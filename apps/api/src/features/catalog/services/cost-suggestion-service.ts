import {
  type CostSuggestionsQuery,
  type CostSuggestionsResponse,
  toBusinessDate,
} from "@workspace/contracts"
import type { Clock } from "../../shared"
import { toCostSuggestionsResponse } from "../helpers/to-cost-suggestions-response"
import type { CostSuggestionRepository } from "../repositories/cost-suggestion-repository"

type CostSuggestionDependencies = { suggestions: CostSuggestionRepository; clock: Clock }

export function createCostSuggestionService({ suggestions, clock }: CostSuggestionDependencies) {
  return {
    // Default period: from the first sale to today's business date.
    async suggest(query: CostSuggestionsQuery): Promise<CostSuggestionsResponse> {
      const to = query.to ?? toBusinessDate(clock.now())
      const aggregates = await suggestions.loadAggregates({ from: query.from, to })
      const from = query.from ?? aggregates.sample.firstSaleDate ?? to
      return toCostSuggestionsResponse({ from, to }, aggregates)
    },
  }
}

export type CostSuggestionService = ReturnType<typeof createCostSuggestionService>
