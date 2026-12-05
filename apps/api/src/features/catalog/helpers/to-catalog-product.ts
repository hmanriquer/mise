import type {
  CatalogOptionGroup,
  CatalogProduct,
  CatalogVariant,
  ChannelPrices,
} from "@workspace/contracts"
import type { ProductRow, VariantPriceRow, VariantRow } from "../types/catalog-rows"
import type { CatalogLookups } from "./catalog-lookups"

function toOptionGroups(productId: string, lookups: CatalogLookups): CatalogOptionGroup[] {
  const groups = lookups.optionGroupsByProduct.get(productId) ?? []
  return groups.map((group) => ({
    id: group.id,
    name: group.name,
    sortOrder: group.sortOrder,
    values: (lookups.optionValuesByGroup.get(group.id) ?? []).map((value) => ({
      id: value.id,
      name: value.name,
      sortOrder: value.sortOrder,
    })),
  }))
}

function toPrices(prices: readonly VariantPriceRow[]): ChannelPrices {
  return Object.fromEntries(prices.map((price) => [price.channel, price.priceCents]))
}

function toVariant(
  variant: VariantRow,
  optionValueIds: string[],
  prices: readonly VariantPriceRow[],
): CatalogVariant {
  return {
    id: variant.id,
    label: variant.label,
    sortOrder: variant.sortOrder,
    optionValueIds,
    estimatedCostCents: variant.estimatedCostCents,
    costSource: variant.costSource,
    prices: toPrices(prices),
    placeholderPrices: prices.filter((price) => price.isPlaceholder).map((price) => price.channel),
  }
}

// A variant is sellable only while every option value it is made of is still visible.
function toVariants(
  productId: string,
  visibleValueIds: readonly string[],
  lookups: CatalogLookups,
): CatalogVariant[] {
  const variants = lookups.variantsByProduct.get(productId) ?? []
  return variants.flatMap((variant) => {
    const linkedValueIds = lookups.optionValueIdsByVariant.get(variant.id) ?? new Set<string>()
    const optionValueIds = visibleValueIds.filter((valueId) => linkedValueIds.has(valueId))
    if (optionValueIds.length < linkedValueIds.size) {
      return []
    }
    return [toVariant(variant, optionValueIds, lookups.pricesByVariant.get(variant.id) ?? [])]
  })
}

export function toCatalogProduct(product: ProductRow, lookups: CatalogLookups): CatalogProduct {
  const optionGroups = toOptionGroups(product.id, lookups)
  // Group order, then value order: the order a variant lists its option values in.
  const visibleValueIds = optionGroups.flatMap((group) => group.values.map((value) => value.id))
  return {
    id: product.id,
    categoryId: product.categoryId,
    name: product.name,
    sortOrder: product.sortOrder,
    optionGroups,
    variants: toVariants(product.id, visibleValueIds, lookups),
  }
}
