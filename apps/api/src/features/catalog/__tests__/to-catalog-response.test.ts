import { CHANNEL, COST_SOURCE } from "@workspace/contracts"
import { describe, expect, it } from "vitest"
import { toCatalogResponse } from "../helpers/to-catalog-response"
import type { CatalogRows } from "../types/catalog-rows"

const META = { version: "v1", generatedAt: 1_000 }

// Banderilla with Sabor × Relleno (one value each) plus Refresco, in two categories.
function menuRows(): CatalogRows {
  return {
    categories: [
      { id: "banderillas", name: "Banderillas", sortOrder: 0 },
      { id: "bebidas", name: "Bebidas", sortOrder: 1 },
    ],
    products: [
      { id: "refresco", categoryId: "bebidas", name: "Refresco", sortOrder: 0 },
      { id: "banderilla", categoryId: "banderillas", name: "Banderilla", sortOrder: 0 },
    ],
    optionGroups: [
      { id: "sabor", productId: "banderilla", name: "Sabor", sortOrder: 0 },
      { id: "relleno", productId: "banderilla", name: "Relleno", sortOrder: 1 },
    ],
    optionValues: [
      { id: "sabor-coreana", optionGroupId: "sabor", name: "Coreana", sortOrder: 0 },
      { id: "relleno-queso", optionGroupId: "relleno", name: "Queso", sortOrder: 0 },
    ],
    variants: [
      {
        id: "banderilla-coreana-queso",
        productId: "banderilla",
        label: "Coreana · Queso",
        sortOrder: 0,
        estimatedCostCents: null,
        costSource: null,
      },
      {
        id: "refresco",
        productId: "refresco",
        label: "Refresco",
        sortOrder: 0,
        estimatedCostCents: 1200,
        costSource: COST_SOURCE.manual,
      },
    ],
    // Link rows arrive in no particular order.
    variantOptionValues: [
      { variantId: "banderilla-coreana-queso", optionValueId: "relleno-queso" },
      { variantId: "banderilla-coreana-queso", optionValueId: "sabor-coreana" },
    ],
    variantPrices: [
      {
        variantId: "banderilla-coreana-queso",
        channel: CHANNEL.counter,
        priceCents: 5500,
        isPlaceholder: false,
      },
      {
        variantId: "banderilla-coreana-queso",
        channel: CHANNEL.didiFood,
        priceCents: 5500,
        isPlaceholder: true,
      },
      { variantId: "refresco", channel: CHANNEL.counter, priceCents: 3000, isPlaceholder: false },
    ],
  }
}

function variantIds(rows: CatalogRows): string[] {
  return toCatalogResponse(rows, META).products.flatMap((product) =>
    product.variants.map((variant) => variant.id),
  )
}

describe("toCatalogResponse", () => {
  it("keeps the version, the time and the categories in order", () => {
    const response = toCatalogResponse(menuRows(), META)

    expect(response.version).toBe(META.version)
    expect(response.generatedAt).toBe(META.generatedAt)
    expect(response.categories.map((category) => category.id)).toEqual(["banderillas", "bebidas"])
  })

  it("lists products in their category's order", () => {
    const response = toCatalogResponse(menuRows(), META)

    expect(response.products.map((product) => product.id)).toEqual(["banderilla", "refresco"])
  })

  it("nests option values under their group, in sort order", () => {
    const [banderilla] = toCatalogResponse(menuRows(), META).products

    expect(banderilla?.optionGroups).toEqual([
      {
        id: "sabor",
        name: "Sabor",
        sortOrder: 0,
        values: [{ id: "sabor-coreana", name: "Coreana", sortOrder: 0 }],
      },
      {
        id: "relleno",
        name: "Relleno",
        sortOrder: 1,
        values: [{ id: "relleno-queso", name: "Queso", sortOrder: 0 }],
      },
    ])
  })

  it("maps a variant's option values in group order, its prices and placeholder channels", () => {
    const [banderilla] = toCatalogResponse(menuRows(), META).products

    expect(banderilla?.variants).toEqual([
      {
        id: "banderilla-coreana-queso",
        label: "Coreana · Queso",
        sortOrder: 0,
        optionValueIds: ["sabor-coreana", "relleno-queso"],
        estimatedCostCents: null,
        costSource: null,
        prices: { counter: 5500, didi_food: 5500 },
        placeholderPrices: [CHANNEL.didiFood],
      },
    ])
  })

  it("leaves out the channel a variant is not sold on, and keeps a known cost", () => {
    const refresco = toCatalogResponse(menuRows(), META).products[1]?.variants[0]

    expect(refresco?.prices).toEqual({ counter: 3000 })
    expect(refresco?.placeholderPrices).toEqual([])
    expect(refresco?.estimatedCostCents).toBe(1200)
    expect(refresco?.costSource).toBe(COST_SOURCE.manual)
  })

  it("drops the products of a hidden category", () => {
    const rows = menuRows()
    rows.categories = rows.categories.filter((category) => category.id !== "bebidas")

    expect(toCatalogResponse(rows, META).products.map((product) => product.id)).toEqual([
      "banderilla",
    ])
  })

  it("drops a variant whose option value is hidden", () => {
    const rows = menuRows()
    rows.optionValues = rows.optionValues.filter((value) => value.id !== "relleno-queso")

    expect(variantIds(rows)).toEqual(["refresco"])
  })

  it("drops the values and variants under a hidden option group", () => {
    const rows = menuRows()
    rows.optionGroups = rows.optionGroups.filter((group) => group.id !== "sabor")

    const [banderilla] = toCatalogResponse(rows, META).products

    expect(banderilla?.optionGroups.map((group) => group.id)).toEqual(["relleno"])
    expect(banderilla?.variants).toEqual([])
  })
})
