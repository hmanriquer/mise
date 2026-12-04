import { EXPENSE_ERROR, expenseSchema } from "@workspace/contracts"
import { describe, expect, it } from "vitest"
import { middayOn } from "../../shared/__tests__/support/business-time"
import { createOwnerClient } from "../../shared/__tests__/support/owner-client"
import { startSyncSession } from "../../shared/__tests__/support/sync-session"
import { deleteExpense, expenseUrl, patchExpense, syncExpense } from "./support/expense-requests"

const SYNCED_VERSION = 1
const UNKNOWN_EXPENSE_ID = "01900000-0000-7000-8000-000000000000"

// After a 409 the editor reloads the one expense it was editing, whatever list page it is on.
describe("GET /api/v1/expenses/:id", () => {
  it("answers the live expense at its current version", async () => {
    const { client, deviceId } = await startSyncSession()
    const created = await syncExpense(client, deviceId, { spentAt: middayOn("2026-11-18") })
    await patchExpense(client, created.id, { version: SYNCED_VERSION, amountCents: 67_000 })

    const response = await client.request(expenseUrl(created.id))

    expect(response.status).toBe(200)
    expect(expenseSchema.parse(await response.json())).toMatchObject({
      id: created.id,
      amountCents: 67_000,
      businessDate: "2026-11-18",
      version: SYNCED_VERSION + 1,
    })
  })

  it("answers 404 for an unknown or deleted expense", async () => {
    const { client, deviceId } = await startSyncSession()
    const created = await syncExpense(client, deviceId)
    await deleteExpense(client, created.id, SYNCED_VERSION)

    const deleted = await client.request(expenseUrl(created.id))
    const unknown = await client.request(expenseUrl(UNKNOWN_EXPENSE_ID))

    expect([deleted.status, unknown.status]).toEqual([404, 404])
    expect(await deleted.json()).toEqual({ error: EXPENSE_ERROR.notFound })
  })

  it("needs a session", async () => {
    const { client, deviceId } = await startSyncSession()
    const created = await syncExpense(client, deviceId)

    const response = await createOwnerClient().request(expenseUrl(created.id))

    expect(response.status).toBe(401)
  })
})
