import type {
  BusinessDate,
  Channel,
  DateRange,
  OrderDetail,
  OrderListTotals,
  OrderStatus,
  OrderSummary,
  PaymentMethod,
} from "@workspace/contracts"

export interface OrderFilters {
  channel?: Channel
  paymentMethod?: PaymentMethod
  status: OrderStatus
}

// What the list shows, resolved from the URL, today's date and the network.
export interface OrdersView {
  date: BusinessDate
  today: BusinessDate
  filters: OrderFilters
  page: number
  // Offline, only today's sales on this device are known.
  offline: boolean
}

// A list line: the server's summary, or a sale this device has not synced yet.
export type OrderRow = OrderSummary & { queued: boolean }

// The list's subtitle; queued sales are not on the server yet.
export type OrdersTotals = OrderListTotals & { queuedCount: number }

// The detail sheet's order, from the server or, offline, from this device's own record.
export type OrderDetailView = Omit<OrderDetail, "deviceId" | "receivedAt">

// The period on screen, for the "Exportar CSV" menu the route places in the toolbar (#20).
export interface ListedPeriod {
  range: DateRange
  label: string
}
