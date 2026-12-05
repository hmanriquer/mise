import {
  CHANNEL,
  COST_SUGGESTION_MIN_DAYS,
  COST_SUGGESTION_MIN_ORDERS,
  COST_SUGGESTION_STATUS,
  EXPENSE_CATEGORY,
  toBusinessDate,
} from "@workspace/contracts"
import { describe, expect, it } from "vitest"
import { createOwnerClient } from "../../shared/__tests__/support/owner-client"
import { startSyncSession } from "../../shared/__tests__/support/sync-session"
import {
  deleteExpense,
  fetchSuggestions,
  insertExpense,
  insertSales,
  SENCILLA_QUESO_ID,
  SENCILLA_QUESO_PRICE_CENTS,
  suggestionsUrl,
  voidSales,
} from "./support/cost-suggestion-sales"

const NOVEMBER = { from: "2026-11-01", to: "2026-11-30" }
const TEN_DAYS = { from: "2026-11-01", to: "2026-11-10" }
const REFRESCO_ID = "refresco"
const DIDI_PRICE_CENTS = 4800
const SUGGESTED_SENCILLA_CENTS = 1000

// 100 orders of one Sencilla · Queso at $40 = $4,000, and $1,000 of supplies: ratio 0.25.
async function seedFixture(deviceId: string): Promise<void> {
  await insertSales(deviceId, {
    tag: "sencilla",
    range: TEN_DAYS,
    ordersPerDay: 10,
    variantId: SENCILLA_QUESO_ID,
    unitPriceCents: SENCILLA_QUESO_PRICE_CENTS,
  })
  await insertExpense("2026-11-02", 100_000)
}

describe("GET /api/v1/catalog/cost-suggestions", () => {
  it("spreads $1,000 of supplies over $4,000 of counter-priced sales, DiDi units included", async () => {
    const { client, deviceId } = await startSyncSession()
    const counterDays = { from: "2026-11-01", to: "2026-11-09" }
    const base = { variantId: SENCILLA_QUESO_ID, ordersPerDay: 10 }
    await insertSales(deviceId, {
      ...base,
      tag: "mostrador",
      range: counterDays,
      unitPriceCents: SENCILLA_QUESO_PRICE_CENTS,
    })
    // Sold at a DiDi price, weighed at the $40 counter price.
    await insertSales(deviceId, {
      ...base,
      tag: "didi",
      range: { from: "2026-11-10", to: "2026-11-10" },
      unitPriceCents: DIDI_PRICE_CENTS,
      channel: CHANNEL.didiFood,
    })
    await insertExpense("2026-11-02", 60_000)
    await insertExpense("2026-11-03", 40_000, EXPENSE_CATEGORY.packaging)
    await insertExpense("2026-11-04", 50_000, EXPENSE_CATEGORY.utilities)

    expect(await fetchSuggestions(client, NOVEMBER)).toEqual({
      status: COST_SUGGESTION_STATUS.ready,
      range: NOVEMBER,
      ratio: 0.25,
      supplySpendCents: 100_000,
      revenueCents: 400_000,
      suggestions: [
        {
          variantId: SENCILLA_QUESO_ID,
          version: 1,
          productName: "Banderilla",
          label: "Sencilla · Queso",
          currentCostCents: null,
          costSource: null,
          suggestedCostCents: SUGGESTED_SENCILLA_CENTS,
        },
      ],
    })
  })

  it("leaves voided orders and deleted expenses out", async () => {
    const { client, deviceId } = await startSyncSession()
    await seedFixture(deviceId)
    await insertSales(deviceId, {
      tag: "anulados",
      range: { from: "2026-11-05", to: "2026-11-05" },
      ordersPerDay: 5,
      variantId: REFRESCO_ID,
      unitPriceCents: 3000,
      firstFolioSeq: 100,
    })
    await voidSales("anulados")
    await deleteExpense(await insertExpense("2026-11-06", 500_000))

    expect(await fetchSuggestions(client, NOVEMBER)).toMatchObject({
      ratio: 0.25,
      supplySpendCents: 100_000,
      revenueCents: 400_000,
      suggestions: [{ variantId: SENCILLA_QUESO_ID, suggestedCostCents: SUGGESTED_SENCILLA_CENTS }],
    })
  })

  it("reports progress instead of suggestions below the minimum sample", async () => {
    const { client, deviceId } = await startSyncSession()
    await insertSales(deviceId, {
      tag: "pocos",
      range: { from: "2026-11-01", to: "2026-11-07" },
      ordersPerDay: 7,
      variantId: SENCILLA_QUESO_ID,
      unitPriceCents: SENCILLA_QUESO_PRICE_CENTS,
    })
    await insertExpense("2026-11-02", 100_000)

    expect(await fetchSuggestions(client, NOVEMBER)).toEqual({
      status: COST_SUGGESTION_STATUS.insufficientData,
      range: NOVEMBER,
      progress: {
        orderCount: 49,
        requiredOrders: COST_SUGGESTION_MIN_ORDERS,
        salesDays: 7,
        requiredDays: COST_SUGGESTION_MIN_DAYS,
        supplySpendCents: 100_000,
      },
    })
  })

  it("runs from the first sale to today by default, counting the opening stock", async () => {
    const { client, deviceId } = await startSyncSession()
    await seedFixture(deviceId)
    await insertExpense("2026-10-30", 300_000)

    const byDefault = await fetchSuggestions(client)
    const fromFirstSale = await fetchSuggestions(client, { from: TEN_DAYS.from })

    expect(byDefault).toMatchObject({
      range: { from: TEN_DAYS.from, to: toBusinessDate(Date.now()) },
      supplySpendCents: 400_000,
      ratio: 1,
    })
    expect(fromFirstSale).toMatchObject({ supplySpendCents: 100_000, ratio: 0.25 })
  })

  it("answers 401 without a session", async () => {
    const response = await createOwnerClient().request(suggestionsUrl())

    expect(response.status).toBe(401)
  })

  it.each<Record<string, string>>([
    { from: "2026-11-31" },
    { to: "hoy" },
    { from: "2026-11-30", to: "2026-11-01" },
  ])("answers 400 to the query %j", async (query) => {
    const { client } = await startSyncSession()

    const response = await client.request(suggestionsUrl(query))

    expect(response.status).toBe(400)
  })
})
