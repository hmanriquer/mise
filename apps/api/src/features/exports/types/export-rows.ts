import type { Channel, ExpenseCategory, PaymentMethod } from "@workspace/contracts"

// Keyset position: the last row a page returned, in (business_date, id) order.
export type ExportCursor = { businessDate: string; id: string }

export type ExportPage<Row> = { rows: Row[]; next: ExportCursor | null }

// One sold line with its order's columns.
export type OrderLineExportRow = {
  orderId: string
  folio: string
  businessDate: string
  soldAt: number
  channel: Channel
  paymentMethod: PaymentMethod
  customerName: string | null
  externalRef: string | null
  orderTotalCents: number
  voidedAt: number | null
  voidReason: string | null
  lineNumber: number
  productName: string
  variantLabel: string
  quantity: number
  unitPriceCents: number
  lineTotalCents: number
  unitCostCents: number | null
}

export type ExpenseExportRow = {
  id: string
  businessDate: string
  spentAt: number
  category: ExpenseCategory
  description: string
  supplier: string | null
  amountCents: number
}
