import {
  AUDIT_ACTION,
  EXPENSE_CATEGORY,
  EXPENSE_ERROR,
  EXPENSE_MAX_CENTS,
  expenseSchema,
  SYNC_RESULT,
} from "@workspace/contracts"
import { describe, expect, it } from "vitest"
import { auditRows } from "../../shared/__tests__/support/audit-rows"
import { middayOn } from "../../shared/__tests__/support/business-time"
import { startSyncSession, syncResults } from "../../shared/__tests__/support/sync-session"
import { deleteExpense, patchExpense, storedExpense, syncExpense } from "./support/expense-requests"

const SYNCED_VERSION = 1
// 2026-11-19 23:30 in Mexico City, already the 20th in UTC.
const LATE_ON_THE_19TH = Date.parse("2026-11-20T05:30:00.000Z")

describe("PATCH /api/v1/expenses/:id", () => {
  it("saves the edit, bumps the version and moves the business date with spentAt", async () => {
    const { client, deviceId } = await startSyncSession()
    const created = await syncExpense(client, deviceId, { spentAt: middayOn("2026-11-18") })
    const before = Date.now()

    const response = await patchExpense(client, created.id, {
      version: SYNCED_VERSION,
      amountCents: 31_050,
      spentAt: LATE_ON_THE_19TH,
    })

    expect(response.status).toBe(200)
    const saved = expenseSchema.parse(await response.json())
    expect(saved).toMatchObject({
      id: created.id,
      amountCents: 31_050,
      description: created.description,
      spentAt: LATE_ON_THE_19TH,
      businessDate: "2026-11-19",
      version: SYNCED_VERSION + 1,
    })
    expect(saved.updatedAt).toBeGreaterThanOrEqual(before)
    expect(await storedExpense(created.id)).toMatchObject({
      amount_cents: 31_050,
      business_date: "2026-11-19",
      version: SYNCED_VERSION + 1,
      payload_hash: created.payloadHash,
    })
  })

  it("still answers duplicate when the original event syncs again after an edit", async () => {
    const { client, deviceId } = await startSyncSession()
    const created = await syncExpense(client, deviceId)
    await patchExpense(client, created.id, { version: SYNCED_VERSION, amountCents: 1 })

    const [result] = await syncResults(client, [created])

    expect(result).toEqual({ id: created.id, result: SYNC_RESULT.duplicate })
    expect((await storedExpense(created.id))?.amount_cents).toBe(1)
  })

  it("audits the old and new value of each changed field", async () => {
    const { client, deviceId } = await startSyncSession()
    const created = await syncExpense(client, deviceId)

    await patchExpense(client, created.id, {
      version: SYNCED_VERSION,
      category: EXPENSE_CATEGORY.other,
      supplier: null,
    })

    expect(await auditRows(AUDIT_ACTION.expenseUpdated)).toEqual([
      {
        entityId: created.id,
        details: {
          version: SYNCED_VERSION + 1,
          categoryBefore: created.category,
          categoryAfter: EXPENSE_CATEGORY.other,
          supplierBefore: created.supplier,
          supplierAfter: null,
        },
      },
    ])
  })

  it("answers 409 to a stale version and changes nothing", async () => {
    const { client, deviceId } = await startSyncSession()
    const created = await syncExpense(client, deviceId)
    await patchExpense(client, created.id, { version: SYNCED_VERSION, amountCents: 2000 })

    const response = await patchExpense(client, created.id, {
      version: SYNCED_VERSION,
      amountCents: 3000,
    })

    expect(response.status).toBe(409)
    expect(await response.json()).toEqual({ error: EXPENSE_ERROR.versionConflict })
    expect(await storedExpense(created.id)).toMatchObject({
      amount_cents: 2000,
      version: SYNCED_VERSION + 1,
    })
    expect(await auditRows(AUDIT_ACTION.expenseUpdated)).toHaveLength(1)
  })

  it("answers 404 for an unknown or deleted expense", async () => {
    const { client, deviceId } = await startSyncSession()
    const created = await syncExpense(client, deviceId)
    await deleteExpense(client, created.id, SYNCED_VERSION)

    const deleted = await patchExpense(client, created.id, {
      version: SYNCED_VERSION + 1,
      amountCents: 1,
    })
    const unknown = await patchExpense(client, crypto.randomUUID(), {
      version: SYNCED_VERSION,
      amountCents: 1,
    })

    expect([deleted.status, unknown.status]).toEqual([404, 404])
    expect(await deleted.json()).toEqual({ error: EXPENSE_ERROR.notFound })
  })

  it.each([
    { version: SYNCED_VERSION },
    { amountCents: 1 },
    { version: SYNCED_VERSION, amountCents: 0 },
    { version: SYNCED_VERSION, amountCents: EXPENSE_MAX_CENTS + 1 },
    { version: SYNCED_VERSION, amountCents: 12.5 },
    { version: SYNCED_VERSION, description: " " },
  ])("rejects the body %o", async (body) => {
    const { client, deviceId } = await startSyncSession()
    const created = await syncExpense(client, deviceId)

    const response = await patchExpense(client, created.id, body)

    expect(response.status).toBe(400)
    expect((await storedExpense(created.id))?.version).toBe(SYNCED_VERSION)
  })
})
