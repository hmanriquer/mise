import {
  type CatalogEditorProduct,
  type CatalogEditorResponse,
  CHANNEL,
  formatMxn,
} from "@workspace/contracts"
import { ALL_CATEGORIES_TAB } from "../constants/catalog-admin-settings"
import { CATALOG_ADMIN_COPY } from "../constants/copy"
import type { ProductSummary } from "../types/product-summary"

const NONE = 0

function isKnown(cents: number | null | undefined): cents is number {
  return cents !== null && cents !== undefined
}

// "$15.00 – $55.00", one amount when every value is equal, null without any.
export function formatPriceRange(values: readonly (number | null | undefined)[]): string | null {
  const known = values.filter(isKnown)
  if (known.length === NONE) {
    return null
  }
  const lowest = Math.min(...known)
  const highest = Math.max(...known)
  return lowest === highest
    ? formatMxn(lowest)
    : CATALOG_ADMIN_COPY.table.range(formatMxn(lowest), formatMxn(highest))
}

function hasPlaceholderDidiPrice(variant: CatalogEditorProduct["variants"][number]): boolean {
  return variant.placeholderPrices.includes(CHANNEL.didiFood)
}

export function summarizeProduct(
  product: CatalogEditorProduct,
  categoryNames: ReadonlyMap<string, string>,
): ProductSummary {
  const { variants } = product
  return {
    id: product.id,
    name: product.name,
    categoryId: product.categoryId,
    categoryName: categoryNames.get(product.categoryId) ?? CATALOG_ADMIN_COPY.table.none,
    variantCount: variants.length,
    counterRange: formatPriceRange(variants.map((variant) => variant.prices[CHANNEL.counter])),
    didiRange: formatPriceRange(variants.map((variant) => variant.prices[CHANNEL.didiFood])),
    costRange: formatPriceRange(variants.map((variant) => variant.estimatedCostCents)),
    hasPlaceholderDidiPrices: variants.some(hasPlaceholderDidiPrice),
    hasUnknownCost: variants.some((variant) => variant.estimatedCostCents === null),
    isActive: product.isActive,
    version: product.version,
  }
}

// The table rows for one category tab, in catalog order.
export function summarizeCatalog(
  editor: CatalogEditorResponse,
  categoryTab: string,
): ProductSummary[] {
  const categoryNames = new Map(editor.categories.map((category) => [category.id, category.name]))
  return editor.products
    .filter((product) => categoryTab === ALL_CATEGORIES_TAB || product.categoryId === categoryTab)
    .map((product) => summarizeProduct(product, categoryNames))
}

// How many DiDi Food prices are still examples: the page shows one alert while any is.
export function countPlaceholderPrices(products: readonly CatalogEditorProduct[]): number {
  return products.flatMap((product) => product.variants).filter(hasPlaceholderDidiPrice).length
}
