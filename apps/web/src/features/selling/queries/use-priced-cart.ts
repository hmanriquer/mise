import { useMemo } from "react"
import { type ChannelCatalog, useCatalog } from "@/features/catalog"
import { priceCart } from "../helpers/price-cart"
import { useCart } from "../providers/cart-provider"
import type { Cart } from "../types/cart"
import type { PricedCart } from "../types/priced-cart"

const NO_CATALOG: ChannelCatalog = { version: "", categories: [], hasPlaceholderPrices: false }

export interface PricedCartView {
  cart: Cart
  // Null until this device has fetched the catalog once.
  catalog: ChannelCatalog | null
  isCatalogPending: boolean
  pricedCart: PricedCart
}

// The cart priced from the offline catalog of its channel.
export function usePricedCart(): PricedCartView {
  const cart = useCart()
  const catalogQuery = useCatalog(cart.channel)
  const catalog = catalogQuery.data ?? null
  const pricedCart = useMemo(
    () => priceCart(cart, catalog ?? NO_CATALOG, cart.channel),
    [cart, catalog],
  )
  return { cart, catalog, isCatalogPending: catalogQuery.isPending, pricedCart }
}
