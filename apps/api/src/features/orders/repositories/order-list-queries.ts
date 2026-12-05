import { ORDER_STATUS, type OrderStatus } from "@workspace/contracts"
import {
  and,
  between,
  count,
  type Database,
  desc,
  eq,
  isNotNull,
  isNull,
  order,
  type SQL,
  type SQLiteColumn,
} from "@workspace/db"
import type { PageWindow } from "../../shared"
import type { OrderListFilters } from "../types/order-rows"

const STATUS_CONDITION: Record<OrderStatus, SQL | undefined> = {
  [ORDER_STATUS.active]: isNull(order.voidedAt),
  [ORDER_STATUS.voided]: isNotNull(order.voidedAt),
  [ORDER_STATUS.all]: undefined,
}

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
function matching(filters: OrderListFilters): SQL | undefined {
  return and(
    between(order.businessDate, filters.from, filters.to),
    optionalEquals(order.channel, filters.channel),
    optionalEquals(order.paymentMethod, filters.paymentMethod),
    STATUS_CONDITION[filters.status],
  )
}

// Newest sale first; the id breaks ties so pages never overlap.
export function buildOrderListQueries(db: Database, filters: OrderListFilters, window: PageWindow) {
  const where = matching(filters)
  return [
    db.select({ totalItems: count() }).from(order).where(where),
    db
      .select(ORDER_SUMMARY_COLUMNS)
      .from(order)
      .where(where)
      .orderBy(desc(order.soldAt), desc(order.id))
      .limit(window.limit)
      .offset(window.offset),
  ] as const
}
