import { env } from "cloudflare:workers"
import { SYNC_REJECTION_REASON, SYNC_RESULT } from "@workspace/contracts"
import { describe, expect, it } from "vitest"
import { expenseEvent } from "../../shared/__tests__/support/sync-events"
import {
  rowCounts,
  startSyncSession,
  syncResults,
} from "../../shared/__tests__/support/sync-session"

type ExpenseRow = {
  device_id: string
  amount_cents: number
  version: number
  created_at: number
  updated_at: number
  deleted_at: number | null
  payload_hash: string
}

function storedExpense(id: string) {
  return env.DB.prepare(
    "SELECT device_id, amount_cents, version, created_at, updated_at, deleted_at, payload_hash FROM expense WHERE id = ?",
  )
    .bind(id)
    .first<ExpenseRow>()
}

describe("POST /api/v1/sync expenses", () => {
  it("stores a new expense at version 1, stamped with the server's receive time", async () => {
    const { client, deviceId } = await startSyncSession()
    const before = Date.now()
    const expense = await expenseEvent({ deviceId })

    const [result] = await syncResults(client, [expense])

    expect(result).toEqual({ id: expense.id, result: SYNC_RESULT.accepted })
    const stored = await storedExpense(expense.id)
    expect(stored).toMatchObject({
      device_id: deviceId,
      amount_cents: expense.amountCents,
      version: 1,
      deleted_at: null,
      payload_hash: expense.payloadHash,
    })
    expect(stored?.created_at).toBeGreaterThanOrEqual(before)
    expect(stored?.updated_at).toBe(stored?.created_at)
  })

  it("rejects an expense whose business date is not the Mexico City date it was spent", async () => {
    const { client, deviceId } = await startSyncSession()
    const expense = await expenseEvent({ deviceId }, { businessDate: "2020-01-01" })

    const [result] = await syncResults(client, [expense])

    expect(result?.reason).toBe(SYNC_REJECTION_REASON.invalidBusinessDate)
    expect((await rowCounts()).expense).toBe(0)
  })

  it("rejects an amount above the expense limit as an invalid event", async () => {
    const { client, deviceId } = await startSyncSession()
    const expense = await expenseEvent({ deviceId }, { amountCents: Number.MAX_SAFE_INTEGER })

    const [result] = await syncResults(client, [expense])

    expect(result?.reason).toBe(SYNC_REJECTION_REASON.invalidEvent)
  })
})
