import type { CatalogProduct, CatalogResponse, CatalogVariant, Channel } from "@workspace/contracts"
import type {
  ChannelCatalog,
  ChannelCategory,
  ChannelProduct,
  ChannelVariant,
} from "../types/channel-catalog"

const NONE = 0

function bySortOrder(first: { sortOrder: number }, second: { sortOrder: number }): number {
  return first.sortOrder - second.sortOrder
}

// A variant without a price on the channel is not sold there, so it is left out.
function toChannelVariant(variant: CatalogVariant, channel: Channel): ChannelVariant[] {
  const priceCents = variant.prices[channel]
  if (priceCents === undefined) {
    return []
  }
  const { id, label, optionValueIds, estimatedCostCents, costSource } = variant
  const isPlaceholderPrice = variant.placeholderPrices.includes(channel)
  return [
    { id, label, optionValueIds, estimatedCostCents, costSource, priceCents, isPlaceholderPrice },
  ]
}

function toChannelProduct(product: CatalogProduct, channel: Channel): ChannelProduct[] {
  const variants = [...product.variants]
    .sort(bySortOrder)
    .flatMap((variant) => toChannelVariant(variant, channel))
  if (variants.length === NONE) {
    return []
  }
  const optionGroups = [...product.optionGroups].sort(bySortOrder).map((group) => ({
    ...group,
    values: [...group.values].sort(bySortOrder),
  }))
  return [{ id: product.id, name: product.name, optionGroups, variants }]
}

export function toChannelCatalog(catalog: CatalogResponse, channel: Channel): ChannelCatalog {
  const products = [...catalog.products].sort(bySortOrder)
  const categories: ChannelCategory[] = [...catalog.categories]
    .sort(bySortOrder)
    .map((category) => ({
      id: category.id,
      name: category.name,
      products: products
        .filter((product) => product.categoryId === category.id)
        .flatMap((product) => toChannelProduct(product, channel)),
    }))
    .filter((category) => category.products.length > NONE)
  const hasPlaceholderPrices = categories.some((category) =>
    category.products.some((product) => product.variants.some((v) => v.isPlaceholderPrice)),
  )
  return { version: catalog.version, categories, hasPlaceholderPrices }
}
