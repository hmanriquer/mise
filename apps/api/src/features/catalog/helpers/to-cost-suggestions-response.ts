import {
  COST_SUGGESTION_STATUS,
  type CostSuggestion,
  type CostSuggestionsResponse,
  type DateRange,
  type SuggestedCost,
  suggestEstimatedCosts,
} from "@workspace/contracts"
import type { CostSuggestionAggregates, VariantSalesRow } from "../types/cost-suggestion"

function toCostSuggestion(row: VariantSalesRow, suggested: SuggestedCost): CostSuggestion {
  return {
    variantId: row.variantId,
    version: row.version,
    productName: row.productName,
    label: row.label,
    currentCostCents: row.currentCostCents,
    costSource: row.costSource,
    suggestedCostCents: suggested.suggestedCostCents,
  }
}

// The shared domain function decides; this only names each suggestion for the owner and
// drops the variants that can no longer be edited.
export function toCostSuggestionsResponse(
  range: DateRange,
  { variants, sample, supplySpendCents }: CostSuggestionAggregates,
): CostSuggestionsResponse {
  const result = suggestEstimatedCosts({
    supplySpendCents,
    orderCount: sample.orderCount,
    salesDays: sample.salesDays,
    variants,
  })
  if (result.status === COST_SUGGESTION_STATUS.insufficientData) {
    return { ...result, range }
  }
  const editable = new Map(
    variants.filter((row) => row.isEditable).map((row) => [row.variantId, row]),
  )
  const suggestions = result.suggestions.flatMap((suggested) => {
    const row = editable.get(suggested.variantId)
    return row ? [toCostSuggestion(row, suggested)] : []
  })
  return { ...result, range, suggestions }
}
