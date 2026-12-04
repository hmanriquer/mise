import {
  and,
  between,
  count,
  type Database,
  desc,
  eq,
  expense,
  isNull,
  type SQL,
  sql,
} from "@workspace/db"
import type { PageWindow } from "../../shared"
import type { ExpenseListFilters } from "../types/expense-rows"
import { EXPENSE_COLUMNS } from "./expense-columns"

// The business_date range reads expense_business_date_id_idx. Deleted expenses never count.
function matching(filters: ExpenseListFilters): SQL | undefined {
  return and(
    between(expense.businessDate, filters.from, filters.to),
    isNull(expense.deletedAt),
    filters.category === undefined ? undefined : eq(expense.category, filters.category),
  )
}

// Totals per category over every match, then one page of the matches, newest spend first.
export function buildExpenseListQueries(
  db: Database,
  filters: ExpenseListFilters,
  window: PageWindow,
) {
  const where = matching(filters)
  return [
    db
      .select({
        category: expense.category,
        amountCents: sql<number>`coalesce(sum(${expense.amountCents}), 0)`,
        itemCount: count(),
      })
      .from(expense)
      .where(where)
      .groupBy(expense.category),
    db
      .select(EXPENSE_COLUMNS)
      .from(expense)
      .where(where)
      .orderBy(desc(expense.spentAt), desc(expense.id))
      .limit(window.limit)
      .offset(window.offset),
  ] as const
}
