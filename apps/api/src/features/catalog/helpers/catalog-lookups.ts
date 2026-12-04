import type {
  CatalogRows,
  OptionGroupRow,
  OptionValueRow,
  ProductRow,
  VariantPriceRow,
  VariantRow,
} from "../types/catalog-rows"
import { groupBy } from "./group-by"

// The rows indexed by parent id, built once per response.
export type CatalogLookups = {
  productsByCategory: Map<string, ProductRow[]>
  optionGroupsByProduct: Map<string, OptionGroupRow[]>
  optionValuesByGroup: Map<string, OptionValueRow[]>
  variantsByProduct: Map<string, VariantRow[]>
  optionValueIdsByVariant: Map<string, Set<string>>
  pricesByVariant: Map<string, VariantPriceRow[]>
}

function optionValueIdsByVariant(rows: CatalogRows): Map<string, Set<string>> {
  const links = groupBy(rows.variantOptionValues, (link) => link.variantId)
  return new Map(
    [...links].map(([variantId, variantLinks]) => [
      variantId,
      new Set(variantLinks.map((link) => link.optionValueId)),
    ]),
  )
}

export function buildCatalogLookups(rows: CatalogRows): CatalogLookups {
  return {
    productsByCategory: groupBy(rows.products, (product) => product.categoryId),
    optionGroupsByProduct: groupBy(rows.optionGroups, (group) => group.productId),
    optionValuesByGroup: groupBy(rows.optionValues, (value) => value.optionGroupId),
    variantsByProduct: groupBy(rows.variants, (variant) => variant.productId),
    optionValueIdsByVariant: optionValueIdsByVariant(rows),
    pricesByVariant: groupBy(rows.variantPrices, (price) => price.variantId),
  }
}
