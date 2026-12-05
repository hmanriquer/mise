import {
  AUDIT_ACTION,
  type AuditAction,
  EXPENSES_PAGE_SIZE,
  type Expense,
  type ExpenseListQuery,
  type ExpenseListResponse,
  toPageInfo,
  type UpdateExpenseRequest,
} from "@workspace/contracts"
import {
  type AuditDetails,
  buildAuditLogRow,
  type Clock,
  type IdGenerator,
  toPageWindow,
} from "../../shared"
import { EXPENSE_ENTITY_TYPE } from "../constants/expense-audit"
import { countItems, toExpenseTotals } from "../helpers/expense-totals"
import { nextVersion, planExpenseEdit } from "../helpers/plan-expense-edit"
import type { ExpenseRepository } from "../repositories/expense-repository"

export const EXPENSE_OUTCOME = {
  saved: "saved",
  deleted: "deleted",
  notFound: "not_found",
  versionConflict: "version_conflict",
} as const

type Missing = { outcome: typeof EXPENSE_OUTCOME.notFound }
type Stale = { outcome: typeof EXPENSE_OUTCOME.versionConflict }

export type ExpenseNotWritten = Missing | Stale

export type UpdateExpenseResult =
  | { outcome: typeof EXPENSE_OUTCOME.saved; expense: Expense }
  | Missing
  | Stale

export type DeleteExpenseResult = { outcome: typeof EXPENSE_OUTCOME.deleted } | Missing | Stale

type ExpenseServiceDependencies = {
  expenses: ExpenseRepository
  clock: Clock
  idGenerator: IdGenerator
}

const MISSING: Missing = { outcome: EXPENSE_OUTCOME.notFound }
const STALE: Stale = { outcome: EXPENSE_OUTCOME.versionConflict }

// Expenses are created by sync. Editing and deleting are online only and carry the version
// the expense was loaded at: a stale one gets a conflict, never a silent overwrite.
export function createExpenseService({ expenses, clock, idGenerator }: ExpenseServiceDependencies) {
  function auditRow(action: AuditAction, expenseId: string, details: AuditDetails, now: number) {
    return buildAuditLogRow(
      { action, entityType: EXPENSE_ENTITY_TYPE, entityId: expenseId, details },
      { id: idGenerator.next(), occurredAt: now },
    )
  }

  // The current expense when it can be written at `version`, otherwise why not.
  async function loadAt(id: string, version: number): Promise<Expense | Missing | Stale> {
    const current = await expenses.findLive(id)
    if (current === null) {
      return MISSING
    }
    return current.version === version ? current : STALE
  }

  return {
    async list({ page, ...filters }: ExpenseListQuery): Promise<ExpenseListResponse> {
      const window = toPageWindow(page, EXPENSES_PAGE_SIZE)
      const { categoryRows, rows } = await expenses.listPage(filters, window)
      return {
        ...toPageInfo(page, EXPENSES_PAGE_SIZE, countItems(categoryRows)),
        items: rows,
        totals: toExpenseTotals(categoryRows),
      }
    },

    // Null when the expense does not exist or was deleted.
    find(id: string): Promise<Expense | null> {
      return expenses.findLive(id)
    },

    async update(id: string, request: UpdateExpenseRequest): Promise<UpdateExpenseResult> {
      const current = await loadAt(id, request.version)
      if ("outcome" in current) {
        return current
      }
      const now = clock.now()
      const { changes, details } = planExpenseEdit(current, request, now)
      const audit = auditRow(AUDIT_ACTION.expenseUpdated, id, details, now)
      const saved = await expenses.updateWithAudit(current, changes, audit)
      return saved === null ? STALE : { outcome: EXPENSE_OUTCOME.saved, expense: saved }
    },

    async remove(id: string, version: number): Promise<DeleteExpenseResult> {
      const current = await loadAt(id, version)
      if ("outcome" in current) {
        return current
      }
      const now = clock.now()
      const changes = { version: nextVersion(current), updatedAt: now, deletedAt: now }
      const details = {
        version: changes.version,
        category: current.category,
        amountCents: current.amountCents,
        businessDate: current.businessDate,
      }
      const audit = auditRow(AUDIT_ACTION.expenseDeleted, id, details, now)
      const deleted = await expenses.softDeleteWithAudit(current, changes, audit)
      return deleted ? { outcome: EXPENSE_OUTCOME.deleted } : STALE
    },
  }
}

export type ExpenseService = ReturnType<typeof createExpenseService>
