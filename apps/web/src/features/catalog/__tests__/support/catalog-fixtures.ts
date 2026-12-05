import { type CatalogResponse, type CatalogVariant, CHANNEL } from "@workspace/contracts"
import type { CatalogSnapshot } from "../../types/catalog-snapshot"

export const COUNTER_PRICE_CENTS = 4000

export function buildVariant(overrides: Partial<CatalogVariant> = {}): CatalogVariant {
  return {
    id: "variant-sencilla",
    label: "Sencilla",
    sortOrder: 1,
    optionValueIds: [],
    estimatedCostCents: null,
    costSource: null,
    prices: { [CHANNEL.counter]: COUNTER_PRICE_CENTS, [CHANNEL.didiFood]: COUNTER_PRICE_CENTS },
    placeholderPrices: [CHANNEL.didiFood],
    ...overrides,
  }
}

// Categories and products listed out of sort order on purpose.
export function buildCatalog(): CatalogResponse {
  return {
    version: "v7",
    generatedAt: 0,
    categories: [
      { id: "bebidas", name: "Bebidas", sortOrder: 3 },
      { id: "banderillas", name: "Banderillas", sortOrder: 1 },
      { id: "papas", name: "Papas", sortOrder: 2 },
    ],
    products: [
      {
        id: "coca",
        categoryId: "bebidas",
        name: "Coca-Cola",
        sortOrder: 1,
        optionGroups: [],
        variants: [buildVariant({ id: "coca-600", label: "600 ml", placeholderPrices: [] })],
      },
      {
        id: "banderilla",
        categoryId: "banderillas",
        name: "Banderilla",
        sortOrder: 1,
        optionGroups: [
          {
            id: "relleno",
            name: "Relleno",
            sortOrder: 2,
            values: [
              { id: "queso", name: "Queso", sortOrder: 2 },
              { id: "salchicha", name: "Salchicha", sortOrder: 1 },
            ],
          },
          { id: "sabor", name: "Sabor", sortOrder: 1, values: [] },
        ],
        variants: [
          buildVariant({ id: "queso", label: "Queso", sortOrder: 2 }),
          buildVariant({ id: "salchicha", label: "Salchicha", sortOrder: 1 }),
        ],
      },
      {
        id: "papas-gajo",
        categoryId: "papas",
        name: "Papas gajo",
        sortOrder: 1,
        optionGroups: [],
        variants: [buildVariant({ id: "gajo", prices: { [CHANNEL.counter]: 5000 } })],
      },
    ],
  }
}

export function buildSnapshot(etag = '"v7"'): CatalogSnapshot {
  return { etag, catalog: buildCatalog() }
}
