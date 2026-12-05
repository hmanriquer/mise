import type { OrderListQuery, OrderSummary } from "@workspace/contracts"

export type OrderListFilters = Omit<OrderListQuery, "page">

// D1 stores flags as a JSON array in text.
export type OrderSummaryRow = Omit<OrderSummary, "flags"> & { flags: string }

export type OrderDetailRow = OrderSummaryRow & {
  deviceId: string
  deviceCode: string
  estimatedCostCents: number | null
  cashReceivedCents: number | null
  changeCents: number | null
  externalRef: string | null
  customerName: string | null
  note: string | null
  receivedAt: number
  voidReason: string | null
}
