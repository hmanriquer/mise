import {
  countsAsSupplies,
  type DateRange,
  EXPENSE_CATEGORY,
  enumValues,
} from "@workspace/contracts"
import {
  and,
  between,
  count,
  type Database,
  expense,
  inArray,
  isNull,
  order,
  type SQLiteColumn,
  sql,
} from "@workspace/db"
import type { ReportRanges } from "../types/report-aggregates"
import { variantLinesQuery } from "./variant-lines-query"

const SUPPLY_CATEGORIES = enumValues(EXPENSE_CATEGORY).filter(countsAsSupplies)

function sumCents(column: SQLiteColumn) {
  return sql<number>`coalesce(sum(${column}), 0)`
}

// Both periods in one index range: they are adjacent, previous first.
function spanOf({ range, previousRange }: ReportRanges): DateRange {
  return { from: previousRange.from, to: range.to }
}

function liveOrdersIn(range: DateRange) {
  return and(between(order.businessDate, range.from, range.to), isNull(order.voidedAt))
}

function liveExpensesIn(range: DateRange) {
  return and(between(expense.businessDate, range.from, range.to), isNull(expense.deletedAt))
}

// Every report query of one request. The period ones read only an indexed business_date
// range; the all-time ones behind the supplies balance read the whole history.
export function buildReportQueries(db: Database, ranges: ReportRanges) {
  const span = spanOf(ranges)
  const period = [
    db
      .select({
        businessDate: order.businessDate,
        channel: order.channel,
        paymentMethod: order.paymentMethod,
        salesCents: sumCents(order.totalCents),
        orderCount: count(),
      })
      .from(order)
      .where(liveOrdersIn(span))
      .groupBy(order.businessDate, order.channel, order.paymentMethod),
    db
      .select({
        businessDate: expense.businessDate,
        category: expense.category,
        amountCents: sumCents(expense.amountCents),
      })
      .from(expense)
      .where(liveExpensesIn(span))
      .groupBy(expense.businessDate, expense.category),
    variantLinesQuery(db, between(order.businessDate, ranges.range.from, ranges.range.to)),
    variantLinesQuery(
      db,
      between(order.businessDate, ranges.previousRange.from, ranges.previousRange.to),
    ),
  ] as const
  const allTime = [
    variantLinesQuery(db),
    db
      .select({ amountCents: sumCents(expense.amountCents) })
      .from(expense)
      .where(and(inArray(expense.category, SUPPLY_CATEGORIES), isNull(expense.deletedAt))),
  ] as const
  return { period, allTime }
}
