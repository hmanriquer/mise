import { describe, expect, it } from "vitest"
import { COST_SUGGESTION_STATUS } from "../catalog/cost-suggestion-schemas"
import {
  COST_SUGGESTION_MIN_DAYS,
  COST_SUGGESTION_MIN_ORDERS,
  type CostSuggestionInput,
  suggestEstimatedCosts,
} from "../catalog/cost-suggestions"
import { toCents } from "../money/money"

// The issue's fixture: $1,000 of supplies over $4,000 of sales at counter prices.
function fixture(overrides: Partial<CostSuggestionInput> = {}): CostSuggestionInput {
  return {
    supplySpendCents: toCents(1000),
    orderCount: COST_SUGGESTION_MIN_ORDERS,
    salesDays: COST_SUGGESTION_MIN_DAYS,
    variants: [
      { variantId: "banderilla-sencilla-queso", unitsSold: 70, counterPriceCents: toCents(40) },
      { variantId: "refresco", unitsSold: 40, counterPriceCents: toCents(30) },
    ],
    ...overrides,
  }
}

describe("suggestEstimatedCosts", () => {
  it("spreads $1,000 of supplies over $4,000 of sales: ratio 0.25, a $40 variant costs $10", () => {
    expect(suggestEstimatedCosts(fixture())).toEqual({
      status: COST_SUGGESTION_STATUS.ready,
      ratio: 0.25,
      supplySpendCents: toCents(1000),
      revenueCents: toCents(4000),
      suggestions: [
        { variantId: "banderilla-sencilla-queso", suggestedCostCents: toCents(10) },
        { variantId: "refresco", suggestedCostCents: toCents(7.5) },
      ],
    })
  })

  it("rounds each suggestion to whole centavos", () => {
    const result = suggestEstimatedCosts(
      fixture({
        supplySpendCents: 100,
        variants: [
          { variantId: "a", unitsSold: 1, counterPriceCents: 100 },
          { variantId: "b", unitsSold: 2, counterPriceCents: 100 },
        ],
      }),
    )

    // k = 100 / 300; each $1 variant gets 33.33… → 33 centavos.
    expect(result).toMatchObject({
      suggestions: [
        { variantId: "a", suggestedCostCents: 33 },
        { variantId: "b", suggestedCostCents: 33 },
      ],
    })
  })

  it("suggests nothing for a variant that was not sold", () => {
    const result = suggestEstimatedCosts(
      fixture({
        variants: [
          { variantId: "banderilla-sencilla-queso", unitsSold: 100, counterPriceCents: 4000 },
          { variantId: "malteada", unitsSold: 0, counterPriceCents: 5000 },
        ],
      }),
    )

    expect(result).toMatchObject({
      revenueCents: toCents(4000),
      suggestions: [{ variantId: "banderilla-sencilla-queso", suggestedCostCents: 1000 }],
    })
  })

  it.each([
    ["one order short", { orderCount: COST_SUGGESTION_MIN_ORDERS - 1 }],
    ["one day short", { salesDays: COST_SUGGESTION_MIN_DAYS - 1 }],
  ])("returns insufficient data with progress when %s", (_, sample) => {
    const input = fixture(sample)

    expect(suggestEstimatedCosts(input)).toEqual({
      status: COST_SUGGESTION_STATUS.insufficientData,
      progress: {
        orderCount: input.orderCount,
        requiredOrders: COST_SUGGESTION_MIN_ORDERS,
        salesDays: input.salesDays,
        requiredDays: COST_SUGGESTION_MIN_DAYS,
        supplySpendCents: input.supplySpendCents,
      },
    })
  })

  it("returns insufficient data while no supply spend is recorded", () => {
    expect(suggestEstimatedCosts(fixture({ supplySpendCents: 0 }))).toMatchObject({
      status: COST_SUGGESTION_STATUS.insufficientData,
      progress: { orderCount: COST_SUGGESTION_MIN_ORDERS, supplySpendCents: 0 },
    })
  })

  it("returns insufficient data when nothing sold has a counter price to weigh", () => {
    const variants = [{ variantId: "gratis", unitsSold: 3, counterPriceCents: 0 }]

    expect(suggestEstimatedCosts(fixture({ variants }))).toMatchObject({
      status: COST_SUGGESTION_STATUS.insufficientData,
    })
  })
})
