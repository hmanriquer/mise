import type { CatalogOptionGroup, CatalogVariant } from "@workspace/contracts"

// A variant as one channel sells it: its price on that channel resolved.
export interface ChannelVariant
  extends Pick<
    CatalogVariant,
    "id" | "label" | "optionValueIds" | "estimatedCostCents" | "costSource"
  > {
  priceCents: number
  isPlaceholderPrice: boolean
}

export interface ChannelProduct {
  id: string
  name: string
  optionGroups: CatalogOptionGroup[]
  variants: ChannelVariant[]
}

export interface ChannelCategory {
  id: string
  name: string
  products: ChannelProduct[]
}

// What the selling screen (#10) shows for one channel, in sort order.
export interface ChannelCatalog {
  version: string
  categories: ChannelCategory[]
  // Any price on this channel is still an example: Vender shows one "precios de ejemplo" alert.
  hasPlaceholderPrices: boolean
}
