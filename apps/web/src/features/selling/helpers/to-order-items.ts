import type { OrderItemSnapshot } from "@workspace/contracts"
import type { PricedCart } from "../types/priced-cart"

// The order schema takes a note only when it says something; a blank note becomes null.
function toOrderNote(note: string): string | null {
  const trimmed = note.trim()
  return trimmed === "" ? null : trimmed
}

// The cart's lines as the order item snapshots checkout stores.
export function toOrderItems(cart: Pick<PricedCart, "lines">): OrderItemSnapshot[] {
  return cart.lines.map(({ lineId: _lineId, note, ...item }) => ({
    ...item,
    note: toOrderNote(note),
  }))
}
