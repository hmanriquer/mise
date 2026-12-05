import { COST_SUGGESTION_STATUS, type CostSuggestionProgress } from "./cost-suggestion-schemas"

// The minimum sample before one cost ratio says anything. A "day" is a business date with
// at least one non-voided order: days the stand was closed teach nothing about costs.
export const COST_SUGGESTION_MIN_DAYS = 7
export const COST_SUGGESTION_MIN_ORDERS = 50

// Units of one variant sold in the period (every channel), weighed at its counter price.
export type VariantSales = { variantId: string; unitsSold: number; counterPriceCents: number }

export type CostSuggestionInput = {
  // Expenses that count as supplies (`countsAsSupplies`), deleted ones excluded.
  supplySpendCents: number
  // Non-voided orders and the distinct business dates they fall on.
  orderCount: number
  salesDays: number
  variants: readonly VariantSales[]
}

export type SuggestedCost = { variantId: string; suggestedCostCents: number }

export type CostSuggestionResult =
  | {
      status: typeof COST_SUGGESTION_STATUS.ready
      ratio: number
      supplySpendCents: number
      revenueCents: number
      suggestions: SuggestedCost[]
    }
  | { status: typeof COST_SUGGESTION_STATUS.insufficientData; progress: CostSuggestionProgress }

function hasMinimumSample({ orderCount, salesDays }: CostSuggestionInput): boolean {
  return orderCount >= COST_SUGGESTION_MIN_ORDERS && salesDays >= COST_SUGGESTION_MIN_DAYS
}

function insufficientData(input: CostSuggestionInput): CostSuggestionResult {
  return {
    status: COST_SUGGESTION_STATUS.insufficientData,
    progress: {
      orderCount: input.orderCount,
      requiredOrders: COST_SUGGESTION_MIN_ORDERS,
      salesDays: input.salesDays,
      requiredDays: COST_SUGGESTION_MIN_DAYS,
      supplySpendCents: input.supplySpendCents,
    },
  }
}

// One cost ratio for the period, k = S / Σ(u × p), applied to each sold variant's counter
// price: the same as spreading the supply spend by each variant's share of revenue.
// Without supply spend or priced sales there is nothing to spread, so no suggestion either.
export function suggestEstimatedCosts(input: CostSuggestionInput): CostSuggestionResult {
  const sold = input.variants.filter((variant) => variant.unitsSold > 0)
  const revenueCents = sold.reduce(
    (sum, variant) => sum + variant.unitsSold * variant.counterPriceCents,
    0,
  )
  if (!hasMinimumSample(input) || input.supplySpendCents <= 0 || revenueCents <= 0) {
    return insufficientData(input)
  }
  const { supplySpendCents } = input
  return {
    status: COST_SUGGESTION_STATUS.ready,
    ratio: supplySpendCents / revenueCents,
    supplySpendCents,
    revenueCents,
    // round(S × p / R) is round(k × p) without k's floating-point error.
    suggestions: sold.map((variant) => ({
      variantId: variant.variantId,
      suggestedCostCents: Math.round((supplySpendCents * variant.counterPriceCents) / revenueCents),
    })),
  }
}
