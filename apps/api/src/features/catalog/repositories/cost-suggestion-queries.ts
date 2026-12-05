import { SUPPLY_EXPENSE_CATEGORIES } from "@workspace/contracts"
import {
  and,
  between,
  count,
  type Database,
  expense,
  inArray,
  isNull,
  lte,
  order,
  type SQLiteColumn,
  sql,
} from "@workspace/db"
import type { SuggestionPeriod } from "../types/cost-suggestion"
import { variantSalesQuery } from "./variant-sales-query"

// Without `from` the period reaches back to the first sale, so it needs no lower bound. The
// supplies bought before that first sale count too: the opening stock fed the first sales.
function inPeriod(businessDate: SQLiteColumn, { from, to }: SuggestionPeriod) {
  return from === undefined ? lte(businessDate, to) : between(businessDate, from, to)
}

// Every query reads only the indexed business_date range of orders or expenses.
export function buildCostSuggestionQueries(db: Database, period: SuggestionPeriod) {
  const liveOrders = and(inPeriod(order.businessDate, period), isNull(order.voidedAt))
  return [
    variantSalesQuery(db, liveOrders),
    db
      .select({
        orderCount: count(),
        salesDays: sql<number>`count(distinct ${order.businessDate})`,
        firstSaleDate: sql<string | null>`min(${order.businessDate})`,
      })
      .from(order)
      .where(liveOrders),
    db
      .select({ amountCents: sql<number>`coalesce(sum(${expense.amountCents}), 0)` })
      .from(expense)
      .where(
        and(
          inPeriod(expense.businessDate, period),
          inArray(expense.category, [...SUPPLY_EXPENSE_CATEGORIES]),
          isNull(expense.deletedAt),
        ),
      ),
  ] as const
}
