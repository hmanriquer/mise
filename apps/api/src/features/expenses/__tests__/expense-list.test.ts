import {
  EXPENSE_CATEGORY,
  EXPENSES_PAGE_SIZE,
  FIRST_PAGE,
  SYNC_BATCH_SIZE,
  SYNC_RESULT,
} from "@workspace/contracts"
import { describe, expect, it } from "vitest"
import { middayOn } from "../../shared/__tests__/support/business-time"
import { expenseEvent } from "../../shared/__tests__/support/sync-events"
import { startSyncSession, syncResults } from "../../shared/__tests__/support/sync-session"
import { expensesUrl, listExpenses, syncExpense } from "./support/expense-requests"

const WEEK = { from: "2026-11-16", to: "2026-11-22" }
const EXTRA_EXPENSES = 2
const SMALL_AMOUNT_CENTS = 100

function idsOf(response: { items: { id: string }[] }): string[] {
  return response.items.map((item) => item.id)
}

describe("GET /api/v1/expenses", () => {
  it("lists the expenses of the range newest first with the totals by category", async () => {
    const { client, deviceId } = await startSyncSession()
    const at = (date: string, minutes = 0) => ({ spentAt: middayOn(date, minutes) })
    const salchichas = await syncExpense(client, deviceId, {
      ...at("2026-11-16"),
      amountCents: 18_200,
    })
    const vasos = await syncExpense(client, deviceId, {
      ...at("2026-11-18"),
      amountCents: 4800,
      category: EXPENSE_CATEGORY.packaging,
    })
    const queso = await syncExpense(client, deviceId, {
      ...at("2026-11-18", 30),
      amountCents: 5001,
    })
    const gas = await syncExpense(client, deviceId, {
      ...at("2026-11-22"),
      amountCents: 4200,
      category: EXPENSE_CATEGORY.utilities,
    })
    await syncExpense(client, deviceId, { ...at("2026-11-15"), amountCents: 9900 })
    await syncExpense(client, deviceId, { ...at("2026-11-23"), amountCents: 9900 })

    const response = await listExpenses(client, WEEK)

    expect(idsOf(response)).toEqual([gas.id, queso.id, vasos.id, salchichas.id])
    expect(response).toMatchObject({ page: FIRST_PAGE, totalItems: 4, totalPages: 1 })
    expect(response.items[0]).toMatchObject({
      category: EXPENSE_CATEGORY.utilities,
      amountCents: 4200,
      description: gas.description,
      supplier: gas.supplier,
      businessDate: "2026-11-22",
      version: 1,
    })
    expect(response.totals).toEqual({
      totalCents: 32_201,
      byCategory: [
        { category: EXPENSE_CATEGORY.supplies, amountCents: 23_201 },
        { category: EXPENSE_CATEGORY.packaging, amountCents: 4800 },
        { category: EXPENSE_CATEGORY.utilities, amountCents: 4200 },
        { category: EXPENSE_CATEGORY.other, amountCents: 0 },
      ],
    })
  })

  it("filters by category, totals included", async () => {
    const { client, deviceId } = await startSyncSession()
    const spentAt = middayOn("2026-11-18")
    await syncExpense(client, deviceId, { spentAt, amountCents: 18_200 })
    const vasos = await syncExpense(client, deviceId, {
      spentAt,
      amountCents: 4800,
      category: EXPENSE_CATEGORY.packaging,
    })

    const response = await listExpenses(client, { ...WEEK, category: EXPENSE_CATEGORY.packaging })

    expect(idsOf(response)).toEqual([vasos.id])
    expect(response.totals.totalCents).toBe(4800)
  })

  it("keeps an expense synced twice, as after a retry, exactly once", async () => {
    const { client, deviceId } = await startSyncSession()
    const event = await expenseEvent({ deviceId }, { spentAt: middayOn("2026-11-18") })

    const [first] = await syncResults(client, [event])
    const [retry] = await syncResults(client, [event])
    const response = await listExpenses(client, WEEK)

    expect([first?.result, retry?.result]).toEqual([SYNC_RESULT.accepted, SYNC_RESULT.duplicate])
    expect(idsOf(response)).toEqual([event.id])
    expect(response.totals.totalCents).toBe(event.amountCents)
  })

  it("pages through every expense once while the totals cover them all", async () => {
    const { client, deviceId } = await startSyncSession()
    const count = EXPENSES_PAGE_SIZE + EXTRA_EXPENSES
    const events = await Promise.all(
      Array.from({ length: count }, (_, index) =>
        expenseEvent(
          { deviceId },
          { spentAt: middayOn("2026-11-18", index), amountCents: SMALL_AMOUNT_CENTS },
        ),
      ),
    )
    for (let start = 0; start < count; start += SYNC_BATCH_SIZE) {
      await syncResults(client, events.slice(start, start + SYNC_BATCH_SIZE))
    }

    const first = await listExpenses(client, WEEK)
    const second = await listExpenses(client, { ...WEEK, page: "2" })

    expect(first).toMatchObject({ totalItems: count, totalPages: 2 })
    expect(first.items).toHaveLength(EXPENSES_PAGE_SIZE)
    expect(idsOf(second)).toEqual(
      events
        .slice(0, EXTRA_EXPENSES)
        .map((event) => event.id)
        .reverse(),
    )
    expect(second.totals.totalCents).toBe(count * SMALL_AMOUNT_CENTS)
  })

  it.each([
    { from: "2026-11-22", to: "2026-11-16" },
    { ...WEEK, category: "renta" },
  ])("rejects the query %o", async (query) => {
    const { client } = await startSyncSession()

    const response = await client.request(expensesUrl(query))

    expect(response.status).toBe(400)
  })
})
