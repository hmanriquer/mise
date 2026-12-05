import type { Channel } from "@workspace/contracts"
import { createStore } from "zustand/vanilla"
import {
  addVariant,
  clearCart,
  createEmptyCart,
  decrementLine,
  incrementLine,
  removeLine,
  setLineNote,
  switchChannel,
} from "../helpers/cart-transitions"
import type { Cart } from "../types/cart"

export interface CartActions {
  addVariant: (variantId: string) => void
  incrementLine: (lineId: string) => void
  decrementLine: (lineId: string) => void
  removeLine: (lineId: string) => void
  setLineNote: (lineId: string, note: string) => void
  // Checkout (#11) calls this once the sale is in the outbox.
  clearCart: () => void
  switchChannel: (channel: Channel, droppedLineIds: readonly string[]) => void
}

export interface CartState {
  cart: Cart
  actions: CartActions
}

// The store only holds state; every transition is a pure function in helpers/.
export function createCartStore(initial: Cart = createEmptyCart()) {
  return createStore<CartState>()((set) => {
    const apply = (transition: (cart: Cart) => Cart) =>
      set((state) => ({ cart: transition(state.cart) }))
    return {
      cart: initial,
      actions: {
        addVariant: (variantId) => apply((cart) => addVariant(cart, variantId)),
        incrementLine: (lineId) => apply((cart) => incrementLine(cart, lineId)),
        decrementLine: (lineId) => apply((cart) => decrementLine(cart, lineId)),
        removeLine: (lineId) => apply((cart) => removeLine(cart, lineId)),
        setLineNote: (lineId, note) => apply((cart) => setLineNote(cart, lineId, note)),
        clearCart: () => apply(clearCart),
        switchChannel: (channel, droppedLineIds) =>
          apply((cart) => switchChannel(cart, channel, droppedLineIds)),
      },
    }
  })
}

export type CartStore = ReturnType<typeof createCartStore>
