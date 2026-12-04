import { ORDER_STATUS, type OrderStatus } from "@workspace/contracts"
import {
  and,
  between,
  type Database,
  desc,
  eq,
  isNotNull,
  isNull,
  order,
  type SQL,
  type SQLiteColumn,
  sql,
} from "@workspace/db"
import type { PageWindow } from "../../shared"
import type { OrderListFilters } from "../types/order-rows"

export const ORDER_SUMMARY_COLUMNS = {
  id: order.id,
  folio: order.folio,
  businessDate: order.businessDate,
  soldAt: order.soldAt,
  channel: order.channel,
  paymentMethod: order.paymentMethod,
  totalCents: order.totalCents,
  flags: order.flags,
  voidedAt: order.voidedAt,
}

function optionalEquals(column: SQLiteColumn, value: string | undefined): SQL | undefined {
  return value === undefined ? undefined : eq(column, value)
}

// The business_date range reads order_business_date_id_idx; every other filter only narrows the
// rows that range already found.
function inRange(filters: OrderListFilters): SQL | undefined {
  return and(
    between(order.businessDate, filters.from, filters.to),
    optionalEquals(order.channel, filters.channel),
    optionalEquals(order.paymentMethod, filters.paymentMethod),
  )
}

function countWhere(condition: SQL) {
  return sql<number>`coalesce(sum(case when ${condition} then 1 else 0 end), 0)`
}

function sumCentsWhere(condition: SQL) {
  return sql<number>`coalesce(sum(case when ${condition} then ${order.totalCents} else 0 end), 0)`
}

const LIVE = isNull(order.voidedAt)
const VOIDED = isNotNull(order.voidedAt)

const STATUS_CONDITION: Record<OrderStatus, SQL | undefined> = {
  [ORDER_STATUS.active]: LIVE,
  [ORDER_STATUS.voided]: VOIDED,
  [ORDER_STATUS.all]: undefined,
}

// The totals row also gives the page count of every status filter, so no separate count runs.
// Newest sale first; the id breaks ties so pages never overlap.
export function buildOrderListQueries(db: Database, filters: OrderListFilters, window: PageWindow) {
  const range = inRange(filters)
  return [
    db
      .select({
        orderCount: countWhere(LIVE),
        salesCents: sumCentsWhere(LIVE),
        voidedCount: countWhere(VOIDED),
        voidedCents: sumCentsWhere(VOIDED),
      })
      .from(order)
      .where(range),
    db
      .select(ORDER_SUMMARY_COLUMNS)
      .from(order)
      .where(and(range, STATUS_CONDITION[filters.status]))
      .orderBy(desc(order.soldAt), desc(order.id))
      .limit(window.limit)
      .offset(window.offset),
  ] as const
}
