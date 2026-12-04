import type { Database } from "@workspace/db"
import type {
  CostSuggestionAggregates,
  SalesSample,
  SuggestionPeriod,
} from "../types/cost-suggestion"
import { buildCostSuggestionQueries } from "./cost-suggestion-queries"

// An aggregate without GROUP BY always returns one row; these only satisfy the types.
const EMPTY_SAMPLE: SalesSample = { orderCount: 0, salesDays: 0, firstSaleDate: null }
const NO_SPEND_CENTS = 0

export function createCostSuggestionRepository(db: Database) {
  return {
    // One db.batch(): one round trip to D1 for every aggregate.
    async loadAggregates(period: SuggestionPeriod): Promise<CostSuggestionAggregates> {
      const [variants, [sample], [supplies]] = await db.batch(
        buildCostSuggestionQueries(db, period),
      )
      return {
        variants,
        sample: sample ?? EMPTY_SAMPLE,
        supplySpendCents: supplies?.amountCents ?? NO_SPEND_CENTS,
      }
    },
  }
}

export type CostSuggestionRepository = ReturnType<typeof createCostSuggestionRepository>
