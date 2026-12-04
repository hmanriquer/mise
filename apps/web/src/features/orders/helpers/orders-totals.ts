import type { OrderListTotals } from "@workspace/contracts"
import type { OrderRow, OrdersTotals } from "../types/orders-view"

const NO_TOTALS: OrdersTotals = {
  orderCount: 0,
  salesCents: 0,
  voidedCount: 0,
  voidedCents: 0,
  queuedCount: 0,
}

function addRow(totals: OrdersTotals, row: OrderRow): OrdersTotals {
  const queuedCount = totals.queuedCount + (row.queued ? 1 : 0)
  if (row.voidedAt !== null) {
    return {
      ...totals,
      voidedCount: totals.voidedCount + 1,
      voidedCents: totals.voidedCents + row.totalCents,
      queuedCount,
    }
  }
  return {
    ...totals,
    orderCount: totals.orderCount + 1,
    salesCents: totals.salesCents + row.totalCents,
    queuedCount,
  }
}

// The server's totals have every synced sale; queued ones exist only here until they sync, so
// they are added on top, as Inicio does.
export function onlineTotals(server: OrderListTotals, queued: OrderRow[]): OrdersTotals {
  return queued.reduce(addRow, { ...NO_TOTALS, ...server })
}

// Offline, only this device's sales of today are known.
export function offlineTotals(rows: OrderRow[]): OrdersTotals {
  return rows.reduce(addRow, NO_TOTALS)
}
