import {
  type CatalogEditorProduct,
  type CatalogEditorResponse,
  type CatalogEditorVariant,
  CHANNEL,
  COST_SOURCE,
  COST_SUGGESTION_STATUS,
  type CostSuggestion,
  type CostSuggestionsResponse,
  toCents,
} from "@workspace/contracts"

export const FLAVORS = ["Sencilla", "Flamin' Hot", "Flamin' Blue", "Coreana"] as const
export const FILLINGS = ["Mini Salchicha", "Mini Queso", "Salchicha", "Combinada", "Queso"] as const
const FLAVOR_PRICES = [15, 25, 25, 30] as const
const FILLING_STEPS = [0, 7, 10, 17, 25] as const

function slug(name: string): string {
  return name.toLowerCase().replaceAll(/[^a-z]+/g, "-")
}

export function variantIdOf(flavor: string, filling: string): string {
  return `banderilla-${slug(flavor)}-${slug(filling)}`
}

export function buildEditorVariant(
  overrides: Partial<CatalogEditorVariant> = {},
): CatalogEditorVariant {
  const cents = toCents(45)
  return {
    id: "papas-a-la-francesa",
    label: "Papas a la francesa",
    sortOrder: 0,
    optionValueIds: [],
    estimatedCostCents: null,
    costSource: null,
    prices: { [CHANNEL.counter]: cents, [CHANNEL.didiFood]: cents },
    placeholderPrices: [CHANNEL.didiFood],
    version: 1,
    ...overrides,
  }
}

function banderillaVariants(): CatalogEditorVariant[] {
  return FLAVORS.flatMap((flavor, row) =>
    FILLINGS.map((filling, column) => {
      const cents = toCents((FLAVOR_PRICES[row] ?? 0) + (FILLING_STEPS[column] ?? 0))
      return buildEditorVariant({
        id: variantIdOf(flavor, filling),
        label: `${flavor} · ${filling}`,
        sortOrder: row * FILLINGS.length + column,
        optionValueIds: [`sabor-${slug(flavor)}`, `relleno-${slug(filling)}`],
        prices: { [CHANNEL.counter]: cents, [CHANNEL.didiFood]: cents },
      })
    }),
  )
}

export function buildBanderilla(overrides: Partial<CatalogEditorProduct> = {}) {
  return {
    id: "banderilla",
    categoryId: "banderillas",
    name: "Banderilla",
    sortOrder: 0,
    isActive: true,
    version: 7,
    optionGroups: [
      {
        id: "banderilla-sabor",
        name: "Sabor",
        sortOrder: 0,
        values: FLAVORS.map((name, index) => ({
          id: `sabor-${slug(name)}`,
          name,
          sortOrder: index,
        })),
      },
      {
        id: "banderilla-relleno",
        name: "Relleno",
        sortOrder: 1,
        values: FILLINGS.map((name, index) => ({
          id: `relleno-${slug(name)}`,
          name,
          sortOrder: index,
        })),
      },
    ],
    variants: banderillaVariants(),
    ...overrides,
  } satisfies CatalogEditorProduct
}

export function buildSimpleProduct(
  overrides: Partial<CatalogEditorProduct> = {},
): CatalogEditorProduct {
  return {
    id: "papas-a-la-francesa",
    categoryId: "papas",
    name: "Papas a la francesa",
    sortOrder: 0,
    isActive: true,
    version: 1,
    optionGroups: [],
    variants: [buildEditorVariant()],
    ...overrides,
  }
}

export function buildEditor(products?: CatalogEditorProduct[]): CatalogEditorResponse {
  return {
    categories: [
      { id: "banderillas", name: "Banderillas", sortOrder: 0, isActive: true, version: 1 },
      { id: "papas", name: "Papas", sortOrder: 1, isActive: true, version: 1 },
    ],
    products: products ?? [buildBanderilla(), buildSimpleProduct()],
  }
}

export function buildSuggestion(overrides: Partial<CostSuggestion> = {}): CostSuggestion {
  return {
    variantId: "refresco",
    version: 1,
    productName: "Refresco",
    label: "Refresco",
    currentCostCents: null,
    costSource: null,
    suggestedCostCents: toCents(7.5),
    ...overrides,
  }
}

export const MANUAL_SUGGESTION = buildSuggestion({
  variantId: "banderilla-sencilla-queso",
  productName: "Banderilla",
  label: "Sencilla · Queso",
  currentCostCents: toCents(11),
  costSource: COST_SOURCE.manual,
  suggestedCostCents: toCents(10),
})

export function buildReadySuggestions(suggestions: CostSuggestion[]): CostSuggestionsResponse {
  return {
    status: COST_SUGGESTION_STATUS.ready,
    range: { from: "2026-11-09", to: "2026-11-20" },
    ratio: 0.25,
    supplySpendCents: toCents(2300),
    revenueCents: toCents(9200),
    suggestions,
  }
}

type InsufficientSuggestions = Extract<
  CostSuggestionsResponse,
  { status: typeof COST_SUGGESTION_STATUS.insufficientData }
>

export function buildInsufficientSuggestions(): InsufficientSuggestions {
  return {
    status: COST_SUGGESTION_STATUS.insufficientData,
    range: { from: "2026-11-17", to: "2026-11-20" },
    progress: {
      orderCount: 28,
      requiredOrders: 50,
      salesDays: 4,
      requiredDays: 7,
      supplySpendCents: toCents(1250),
    },
  }
}
