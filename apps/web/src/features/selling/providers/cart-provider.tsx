import { createContext, useContext } from "react"
import { useStore } from "zustand"
import type { CartActions, CartStore } from "../stores/cart-store"
import type { Cart } from "../types/cart"

// The composition root builds one cart store, so the cart survives moving between screens.
const CartContext = createContext<CartStore | null>(null)

export const CartProvider = CartContext

function useCartStore(): CartStore {
  const store = useContext(CartContext)
  if (store === null) {
    throw new Error("useCartStore must be used inside CartProvider")
  }
  return store
}

export function useCart(): Cart {
  return useStore(useCartStore(), (state) => state.cart)
}

export function useCartActions(): CartActions {
  return useStore(useCartStore(), (state) => state.actions)
}
