import {
  AUDIT_ACTION,
  EXPENSE_CATEGORY,
  EXPENSE_ERROR,
  REPORT_PERIOD,
  SYNC_RESULT,
} from "@workspace/contracts"
import { describe, expect, it } from "vitest"
import { auditRows } from "../../shared/__tests__/support/audit-rows"
import { middayOn } from "../../shared/__tests__/support/business-time"
import { fetchSummary } from "../../shared/__tests__/support/report-client"
import { startSyncSession, syncResults } from "../../shared/__tests__/support/sync-session"
import {
  deleteExpense,
  expenseUrl,
  listExpenses,
  patchExpense,
  storedExpense,
  syncExpense,
} from "./support/expense-requests"

const SYNCED_VERSION = 1
const DAY = "2026-11-18"
const KEPT_CENTS = 4800
const DELETED_CENTS = 9999

describe("DELETE /api/v1/expenses/:id", () => {
  it("leaves the expense in D1 with deleted_at but out of every list and total", async () => {
    const { client, deviceId } = await startSyncSession()
    const spentAt = middayOn(DAY)
    const kept = await syncExpense(client, deviceId, {
      spentAt,
      amountCents: KEPT_CENTS,
      category: EXPENSE_CATEGORY.packaging,
    })
    const deleted = await syncExpense(client, deviceId, { spentAt, amountCents: DELETED_CENTS })

    const response = await deleteExpense(client, deleted.id, SYNCED_VERSION)

    expect(response.status).toBe(204)
    const stored = await storedExpense(deleted.id)
    expect(stored?.deleted_at).toEqual(expect.any(Number))
    expect(stored?.version).toBe(SYNCED_VERSION + 1)
    const list = await listExpenses(client, { from: DAY, to: DAY })
    expect(list.items.map((item) => item.id)).toEqual([kept.id])
    expect(list.totals.totalCents).toBe(KEPT_CENTS)
    const summary = await fetchSummary(client, REPORT_PERIOD.day, DAY)
    expect(summary.totals.expensesCents).toBe(KEPT_CENTS)
  })

  it("audits the deletion", async () => {
    const { client, deviceId } = await startSyncSession()
    const created = await syncExpense(client, deviceId, { spentAt: middayOn(DAY) })

    await deleteExpense(client, created.id, SYNCED_VERSION)

    expect(await auditRows(AUDIT_ACTION.expenseDeleted)).toEqual([
      {
        entityId: created.id,
        details: {
          version: SYNCED_VERSION + 1,
          category: created.category,
          amountCents: created.amountCents,
          businessDate: DAY,
        },
      },
    ])
  })

  it("does not bring a deleted expense back when its event syncs again", async () => {
    const { client, deviceId } = await startSyncSession()
    const created = await syncExpense(client, deviceId, { spentAt: middayOn(DAY) })
    await deleteExpense(client, created.id, SYNCED_VERSION)

    const [result] = await syncResults(client, [created])

    expect(result).toEqual({ id: created.id, result: SYNC_RESULT.duplicate })
    expect((await listExpenses(client, { from: DAY, to: DAY })).items).toEqual([])
  })

  it("answers 409 to a stale version and keeps the expense", async () => {
    const { client, deviceId } = await startSyncSession()
    const created = await syncExpense(client, deviceId)
    await patchExpense(client, created.id, { version: SYNCED_VERSION, amountCents: 2000 })

    const response = await deleteExpense(client, created.id, SYNCED_VERSION)

    expect(response.status).toBe(409)
    expect(await response.json()).toEqual({ error: EXPENSE_ERROR.versionConflict })
    expect((await storedExpense(created.id))?.deleted_at).toBeNull()
    expect(await auditRows(AUDIT_ACTION.expenseDeleted)).toEqual([])
  })

  it("answers 404 once the expense is already deleted", async () => {
    const { client, deviceId } = await startSyncSession()
    const created = await syncExpense(client, deviceId)
    await deleteExpense(client, created.id, SYNCED_VERSION)

    const response = await deleteExpense(client, created.id, SYNCED_VERSION + 1)

    expect(response.status).toBe(404)
    expect(await response.json()).toEqual({ error: EXPENSE_ERROR.notFound })
  })

  it("requires the version in the query string", async () => {
    const { client, deviceId } = await startSyncSession()
    const created = await syncExpense(client, deviceId)
    const response = await client.request(expenseUrl(created.id), { method: "DELETE" })

    expect(response.status).toBe(400)
    expect((await storedExpense(created.id))?.deleted_at).toBeNull()
  })
})
