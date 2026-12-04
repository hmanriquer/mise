import type { Channel, OrderItemSnapshot } from "@workspace/contracts"

// A cart line with its name, price and cost resolved from one channel's catalog. The note is
// still as typed; toOrderItems shapes the lines into order item snapshots.
export interface PricedCartLine extends Omit<OrderItemSnapshot, "note"> {
  lineId: string
  note: string
}

export interface PricedCart {
  channel: Channel
  lines: PricedCartLine[]
  // Lines whose variant the channel does not sell.
  unpricedLineIds: string[]
  itemCount: number
  totalCents: number
}
