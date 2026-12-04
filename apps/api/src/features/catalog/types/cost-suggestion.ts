import type { BusinessDate, CostSource, VariantSales } from "@workspace/contracts"

// With no `from`, the period is open at the start: see the cost suggestion repository.
export type SuggestionPeriod = { from: BusinessDate | undefined; to: BusinessDate }

// One sold variant, grouped in SQL, with what the owner sees and edits in the catalog.
export type VariantSalesRow = VariantSales & {
  version: number
  productName: string
  label: string
  currentCostCents: number | null
  costSource: CostSource | null
  // Archived variants still weigh in the ratio, but their cost can no longer be edited.
  isEditable: boolean
}

export type SalesSample = {
  orderCount: number
  salesDays: number
  firstSaleDate: BusinessDate | null
}

export type CostSuggestionAggregates = {
  variants: VariantSalesRow[]
  sample: SalesSample
  supplySpendCents: number
}
