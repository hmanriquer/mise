import type { Expense } from "@workspace/contracts"
import { and, type Database, eq, expense, isNull } from "@workspace/db"
import type { AuditLogRow, PageWindow } from "../../shared"
import type {
  CategoryTotalRow,
  ExpenseDeleteChanges,
  ExpenseEditChanges,
  ExpenseListFilters,
  ExpenseVersionGuard,
} from "../types/expense-rows"
import { EXPENSE_COLUMNS } from "./expense-columns"
import { buildExpenseListQueries } from "./expense-list-queries"
import { insertAuditWhere } from "./guarded-audit-insert"

function liveAt({ id, version }: ExpenseVersionGuard) {
  return and(eq(expense.id, id), eq(expense.version, version), isNull(expense.deletedAt))
}

export function createExpenseRepository(db: Database) {
  return {
    // Category totals and one page in one db.batch(): one round trip.
    async listPage(
      filters: ExpenseListFilters,
      window: PageWindow,
    ): Promise<{ categoryRows: CategoryTotalRow[]; rows: Expense[] }> {
      const [categoryRows, rows] = await db.batch(buildExpenseListQueries(db, filters, window))
      return { categoryRows, rows }
    },

    // Null when the expense does not exist or was deleted.
    async findLive(id: string): Promise<Expense | null> {
      const [row] = await db
        .select(EXPENSE_COLUMNS)
        .from(expense)
        .where(and(eq(expense.id, id), isNull(expense.deletedAt)))
      return row ?? null
    },

    // The edit and its audit row in one batch. Null when the guard no longer held. The
    // payload hash never changes, so a re-synced ExpenseCreated still answers `duplicate`.
    async updateWithAudit(
      guard: ExpenseVersionGuard,
      changes: ExpenseEditChanges,
      audit: AuditLogRow,
    ): Promise<Expense | null> {
      const [, updated] = await db.batch([
        insertAuditWhere(db, audit, liveAt(guard)),
        db.update(expense).set(changes).where(liveAt(guard)).returning(EXPENSE_COLUMNS),
      ])
      return updated[0] ?? null
    },

    // Soft delete: the row stays in D1 with deleted_at. False when the guard no longer held.
    async softDeleteWithAudit(
      guard: ExpenseVersionGuard,
      changes: ExpenseDeleteChanges,
      audit: AuditLogRow,
    ): Promise<boolean> {
      const [, deleted] = await db.batch([
        insertAuditWhere(db, audit, liveAt(guard)),
        db.update(expense).set(changes).where(liveAt(guard)).returning({ id: expense.id }),
      ])
      return deleted.length > 0
    },
  }
}

export type ExpenseRepository = ReturnType<typeof createExpenseRepository>
