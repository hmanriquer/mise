import type { DateRange } from "@workspace/contracts"
import {
  and,
  asc,
  between,
  type Database,
  eq,
  expense,
  isNull,
  order,
  orderItem,
  type SQLiteColumn,
  sql,
} from "@workspace/db"
import type { ExportCursor } from "../types/export-rows"

const PAGE_ORDERS_ALIAS = "page_orders"

// Keyset on (business_date, id): the date bounds let the composite index seek straight to
// the cursor, and the row value skips what earlier pages already returned.
function afterCursor(
  businessDate: SQLiteColumn,
  id: SQLiteColumn,
  after: ExportCursor,
  to: string,
) {
  return and(
    between(businessDate, after.businessDate, to),
    sql`(${businessDate}, ${id}) > (${after.businessDate}, ${after.id})`,
  )
}

// The next `pageSize` orders after the cursor, voided ones included, joined to their lines.
// Order ids are UUIDv7, so within a date id order is sale order.
export function orderLinesPageQuery(
  db: Database,
  range: DateRange,
  after: ExportCursor,
  pageSize: number,
) {
  const pageOrders = db
    .select({
      orderId: order.id,
      folio: order.folio,
      businessDate: order.businessDate,
      soldAt: order.soldAt,
      channel: order.channel,
      paymentMethod: order.paymentMethod,
      customerName: order.customerName,
      externalRef: order.externalRef,
      orderTotalCents: order.totalCents,
      voidedAt: order.voidedAt,
      voidReason: order.voidReason,
    })
    .from(order)
    .where(afterCursor(order.businessDate, order.id, after, range.to))
    .orderBy(asc(order.businessDate), asc(order.id))
    .limit(pageSize)
    .as(PAGE_ORDERS_ALIAS)
  return db
    .select({
      orderId: pageOrders.orderId,
      folio: pageOrders.folio,
      businessDate: pageOrders.businessDate,
      soldAt: pageOrders.soldAt,
      channel: pageOrders.channel,
      paymentMethod: pageOrders.paymentMethod,
      customerName: pageOrders.customerName,
      externalRef: pageOrders.externalRef,
      orderTotalCents: pageOrders.orderTotalCents,
      voidedAt: pageOrders.voidedAt,
      voidReason: pageOrders.voidReason,
      lineNumber: orderItem.lineNumber,
      productName: orderItem.productName,
      variantLabel: orderItem.variantLabel,
      quantity: orderItem.quantity,
      unitPriceCents: orderItem.unitPriceCents,
      lineTotalCents: orderItem.lineTotalCents,
      unitCostCents: orderItem.unitCostCents,
    })
    .from(pageOrders)
    .innerJoin(orderItem, eq(orderItem.orderId, pageOrders.orderId))
    .orderBy(asc(pageOrders.businessDate), asc(pageOrders.orderId), asc(orderItem.lineNumber))
}

// The next `pageSize` live expenses after the cursor; soft-deleted ones stay out.
export function expensesPageQuery(
  db: Database,
  range: DateRange,
  after: ExportCursor,
  pageSize: number,
) {
  return db
    .select({
      id: expense.id,
      businessDate: expense.businessDate,
      spentAt: expense.spentAt,
      category: expense.category,
      description: expense.description,
      supplier: expense.supplier,
      amountCents: expense.amountCents,
    })
    .from(expense)
    .where(
      and(
        afterCursor(expense.businessDate, expense.id, after, range.to),
        isNull(expense.deletedAt),
      ),
    )
    .orderBy(asc(expense.businessDate), asc(expense.id))
    .limit(pageSize)
}
