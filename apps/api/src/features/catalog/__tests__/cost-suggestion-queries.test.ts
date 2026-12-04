import { describe, expect, it } from "vitest"
import { queryPlan } from "../../shared/__tests__/support/rows-read"
import { testDatabase } from "../../shared/__tests__/support/test-database"
import { buildCostSuggestionQueries } from "../repositories/cost-suggestion-queries"

const ORDER_INDEX = "USING INDEX order_business_date_id_idx"
const EXPENSE_INDEX = "USING INDEX expense_business_date_id_idx"

describe("cost suggestion queries", () => {
  it("seek the business_date indexes for a bounded period", async () => {
    const period = { from: "2026-11-01", to: "2026-11-30" }
    const [variantSales, sample, supplySpend] = buildCostSuggestionQueries(testDatabase(), period)

    expect(await queryPlan(variantSales)).toContain(ORDER_INDEX)
    expect(await queryPlan(sample)).toContain(ORDER_INDEX)
    expect(await queryPlan(supplySpend)).toContain(EXPENSE_INDEX)
  })

  // From the first sale on, the variant sales read the whole history either way, so SQLite
  // may walk order_item by variant instead, which also spares the GROUP BY a sort.
  it("seek the business_date indexes for the sample and spend of an open period", async () => {
    const period = { from: undefined, to: "2026-11-30" }
    const [, sample, supplySpend] = buildCostSuggestionQueries(testDatabase(), period)

    expect(await queryPlan(sample)).toContain(ORDER_INDEX)
    expect(await queryPlan(supplySpend)).toContain(EXPENSE_INDEX)
  })
})
