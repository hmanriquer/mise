import type { OrderLine, OrderListTotals } from "@workspace/contracts"
import { asc, type Database, device, eq, order, orderItem } from "@workspace/db"
import type { PageWindow } from "../../shared"
import type { OrderDetailRow, OrderListFilters, OrderSummaryRow } from "../types/order-rows"
import { buildOrderListQueries, ORDER_SUMMARY_COLUMNS } from "./order-list-queries"

const ORDER_DETAIL_COLUMNS = {
  ...ORDER_SUMMARY_COLUMNS,
  deviceId: order.deviceId,
  deviceCode: device.code,
  estimatedCostCents: order.estimatedCostCents,
  cashReceivedCents: order.cashReceivedCents,
  changeCents: order.changeCents,
  externalRef: order.externalRef,
  customerName: order.customerName,
  note: order.note,
  receivedAt: order.receivedAt,
  voidReason: order.voidReason,
}

const ORDER_LINE_COLUMNS = {
  lineNumber: orderItem.lineNumber,
  variantId: orderItem.variantId,
  productName: orderItem.productName,
  variantLabel: orderItem.variantLabel,
  quantity: orderItem.quantity,
  unitPriceCents: orderItem.unitPriceCents,
  lineTotalCents: orderItem.lineTotalCents,
  unitCostCents: orderItem.unitCostCents,
  note: orderItem.note,
}

// An aggregate without GROUP BY always answers one row; this only satisfies the types.
const EMPTY_TOTALS: OrderListTotals = {
  orderCount: 0,
  salesCents: 0,
  voidedCount: 0,
  voidedCents: 0,
}

export function createOrderRepository(db: Database) {
  return {
    // Totals and page in one db.batch(): one round trip.
    async listPage(
      filters: OrderListFilters,
      window: PageWindow,
    ): Promise<{ totals: OrderListTotals; rows: OrderSummaryRow[] }> {
      const [[totals], rows] = await db.batch(buildOrderListQueries(db, filters, window))
      return { totals: totals ?? EMPTY_TOTALS, rows }
    },

    async findDetail(orderId: string): Promise<{ row: OrderDetailRow; lines: OrderLine[] } | null> {
      const [[row], lines] = await db.batch([
        db
          .select(ORDER_DETAIL_COLUMNS)
          .from(order)
          .innerJoin(device, eq(device.id, order.deviceId))
          .where(eq(order.id, orderId)),
        db
          .select(ORDER_LINE_COLUMNS)
          .from(orderItem)
          .where(eq(orderItem.orderId, orderId))
          .orderBy(asc(orderItem.lineNumber)),
      ])
      return row === undefined ? null : { row, lines }
    },
  }
}

export type OrderRepository = ReturnType<typeof createOrderRepository>
