import { AUDIT_ACTION, EXPENSES_PAGE_SIZE, FIRST_PAGE } from "@workspace/contracts"
import { describe, expect, it } from "vitest"
import { buildAuditLogRow, toPageWindow } from "../../shared"
import { auditRows } from "../../shared/__tests__/support/audit-rows"
import { queryPlan } from "../../shared/__tests__/support/rows-read"
import { startSyncSession } from "../../shared/__tests__/support/sync-session"
import { testDatabase } from "../../shared/__tests__/support/test-database"
import { buildExpenseListQueries } from "../repositories/expense-list-queries"
import { createExpenseRepository } from "../repositories/expense-repository"
import { storedExpense, syncExpense } from "./support/expense-requests"

const SYNCED_VERSION = 1
const LOST_RACE_VERSION = 7
const NOW = Date.parse("2026-11-20T18:00:00.000Z")

function updateAudit(expenseId: string) {
  return buildAuditLogRow(
    { action: AUDIT_ACTION.expenseUpdated, entityId: expenseId },
    { id: crypto.randomUUID(), occurredAt: NOW },
  )
}

describe("expense repository", () => {
  it("writes neither the edit nor its audit entry when the version changed meanwhile", async () => {
    const { client, deviceId } = await startSyncSession()
    const created = await syncExpense(client, deviceId)
    const current = await createExpenseRepository(testDatabase()).findLive(created.id)
    if (current === null) {
      throw new Error("the synced expense should exist")
    }
    const changes = { ...current, amountCents: 1, version: LOST_RACE_VERSION + 1, updatedAt: NOW }

    const saved = await createExpenseRepository(testDatabase()).updateWithAudit(
      { id: created.id, version: LOST_RACE_VERSION },
      changes,
      updateAudit(created.id),
    )

    expect(saved).toBeNull()
    expect(await storedExpense(created.id)).toMatchObject({
      amount_cents: created.amountCents,
      version: SYNCED_VERSION,
    })
    expect(await auditRows(AUDIT_ACTION.expenseUpdated)).toEqual([])
  })

  it("lists through expense_business_date_id_idx", async () => {
    const queries = buildExpenseListQueries(
      testDatabase(),
      { from: "2026-11-01", to: "2026-11-30" },
      toPageWindow(FIRST_PAGE, EXPENSES_PAGE_SIZE),
    )

    for (const query of queries) {
      expect(await queryPlan(query)).toContain("USING INDEX expense_business_date_id_idx")
    }
  })
})
