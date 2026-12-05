import { describe, expect, it } from "vitest"
import {
  acceptCostSuggestionsRequestSchema,
  COST_SUGGESTION_STATUS,
  costSuggestionsQuerySchema,
  costSuggestionsResponseSchema,
} from "../catalog/cost-suggestion-schemas"

const ITEM = { variantId: "refresco", version: 1, costCents: 750 }

describe("costSuggestionsQuerySchema", () => {
  it.each([
    {},
    { from: "2026-11-01" },
    { to: "2026-11-30" },
    { from: "2026-11-01", to: "2026-11-30" },
  ])("accepts %j", (query) => {
    expect(costSuggestionsQuerySchema.safeParse(query).success).toBe(true)
  })

  it.each([{ from: "2026-11-31" }, { to: "ayer" }, { from: "2026-11-30", to: "2026-11-01" }])(
    "rejects %j",
    (query) => {
      expect(costSuggestionsQuerySchema.safeParse(query).success).toBe(false)
    },
  )
})

describe("acceptCostSuggestionsRequestSchema", () => {
  it("accepts one item per variant", () => {
    expect(acceptCostSuggestionsRequestSchema.safeParse({ items: [ITEM] }).success).toBe(true)
  })

  it.each([
    ["no items", { items: [] }],
    ["a repeated variant", { items: [ITEM, ITEM] }],
    ["a negative cost", { items: [{ ...ITEM, costCents: -1 }] }],
    ["fractional centavos", { items: [{ ...ITEM, costCents: 7.5 }] }],
    ["no version", { items: [{ variantId: ITEM.variantId, costCents: ITEM.costCents }] }],
    ["a null cost", { items: [{ ...ITEM, costCents: null }] }],
  ])("rejects %s", (_, body) => {
    expect(acceptCostSuggestionsRequestSchema.safeParse(body).success).toBe(false)
  })
})

describe("costSuggestionsResponseSchema", () => {
  const range = { from: "2026-11-01", to: "2026-11-10" }

  it("tells the insufficient-data shape apart by its status", () => {
    const parsed = costSuggestionsResponseSchema.parse({
      status: COST_SUGGESTION_STATUS.insufficientData,
      range,
      progress: {
        orderCount: 12,
        requiredOrders: 50,
        salesDays: 3,
        requiredDays: 7,
        supplySpendCents: 0,
      },
    })

    expect(parsed.status).toBe(COST_SUGGESTION_STATUS.insufficientData)
  })

  it("rejects suggestions without a ratio", () => {
    const body = { status: COST_SUGGESTION_STATUS.ready, range, suggestions: [] }

    expect(costSuggestionsResponseSchema.safeParse(body).success).toBe(false)
  })
})
