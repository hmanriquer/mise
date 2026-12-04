import type { Channel } from "@workspace/contracts"

// What the owner picked: variant ids, quantities and notes. Prices are never stored here;
// they always come from the catalog of the selected channel (see priceCart).
export interface CartLine {
  id: string
  variantId: string
  quantity: number
  // As typed; toOrderItems turns a blank note into null.
  note: string
}

export interface Cart {
  channel: Channel
  lines: CartLine[]
  // Line ids are `line-<n>`, so the transitions stay pure and deterministic.
  nextLineNumber: number
}
