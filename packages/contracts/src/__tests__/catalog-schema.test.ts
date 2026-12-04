import { describe, expect, it } from "vitest"
import { catalogResponseSchema, catalogVariantSchema } from "../catalog/catalog-schema"

const VARIANT = {
  id: "refresco",
  label: "Refresco",
  sortOrder: 0,
  optionValueIds: [],
  estimatedCostCents: null,
  costSource: null,
  prices: { counter: 3000, didi_food: 3000 },
  placeholderPrices: ["didi_food"],
}

const CATALOG = {
  version: "abc123",
  generatedAt: 1_763_661_600_000,
  categories: [{ id: "bebidas", name: "Bebidas", sortOrder: 2 }],
  products: [
    {
      id: "refresco",
      categoryId: "bebidas",
      name: "Refresco",
      sortOrder: 0,
      optionGroups: [],
      variants: [VARIANT],
    },
  ],
}

describe("catalogResponseSchema", () => {
  it("accepts a catalog with per-channel prices and an unknown cost", () => {
    expect(catalogResponseSchema.parse(CATALOG)).toEqual(CATALOG)
  })

  it("rejects an empty version", () => {
    expect(catalogResponseSchema.safeParse({ ...CATALOG, version: "" }).success).toBe(false)
  })
})

describe("catalogVariantSchema", () => {
  it("accepts a variant sold on one channel only", () => {
    const counterOnly = { ...VARIANT, prices: { counter: 3000 }, placeholderPrices: [] }

    expect(catalogVariantSchema.parse(counterOnly).prices).toEqual({ counter: 3000 })
  })

  it("accepts a known cost with its source", () => {
    const costed = { ...VARIANT, estimatedCostCents: 1200, costSource: "manual" }

    expect(catalogVariantSchema.safeParse(costed).success).toBe(true)
  })

  it("rejects a price for an unknown channel", () => {
    const unknownChannel = { ...VARIANT, prices: { uber_eats: 3000 } }

    expect(catalogVariantSchema.safeParse(unknownChannel).success).toBe(false)
  })

  it("rejects a price that is not integer cents", () => {
    expect(catalogVariantSchema.safeParse({ ...VARIANT, prices: { counter: 30.5 } }).success).toBe(
      false,
    )
  })

  it("rejects an unknown cost source", () => {
    expect(catalogVariantSchema.safeParse({ ...VARIANT, costSource: "guess" }).success).toBe(false)
  })
})
