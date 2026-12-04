// One row of the Catálogo table: ranges already formatted, badges as flags.
export interface ProductSummary {
  id: string
  name: string
  categoryId: string
  categoryName: string
  variantCount: number
  counterRange: string | null
  didiRange: string | null
  // Over the variants whose cost is known; null when none is.
  costRange: string | null
  hasPlaceholderDidiPrices: boolean
  hasUnknownCost: boolean
  isActive: boolean
  version: number
}
