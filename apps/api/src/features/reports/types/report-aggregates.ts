import type {
  BusinessDate,
  Channel,
  DateRange,
  ExpenseCategory,
  PaymentMethod,
} from "@workspace/contracts"

// Every row is an SQL aggregate: the API never loads one row per order.

export type PaymentSalesRow = {
  channel: Channel
  paymentMethod: PaymentMethod
  salesCents: number
  orderCount: number
}

export type DailySalesRow = PaymentSalesRow & { businessDate: BusinessDate }

export type CategoryExpensesRow = { category: ExpenseCategory; amountCents: number }

export type DailyExpensesRow = CategoryExpensesRow & { businessDate: BusinessDate }

// Order lines of one variant. Lines carry a cost snapshot when the cost was known at sale
// time; the rest fall back to the variant's current catalog cost, which may be unknown too.
export type VariantLinesRow = {
  variantId: string
  productName: string
  variantLabel: string
  catalogCostCents: number | null
  quantity: number
  salesCents: number
  snapshotCostCents: number
  quantityWithoutSnapshot: number
  salesWithoutSnapshotCents: number
}

export type ReportRanges = { range: DateRange; previousRange: DateRange }

export type ReportAggregates = {
  // Both periods: the one before and the current one.
  dailySales: DailySalesRow[]
  dailyExpenses: DailyExpensesRow[]
  currentLines: VariantLinesRow[]
  previousLines: VariantLinesRow[]
  // The whole history, for the supplies balance.
  allTimeLines: VariantLinesRow[]
  allTimeSuppliesCents: number
}
