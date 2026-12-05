import {
  MAX_CLOCK_SKEW_MS,
  ORDER_FLAG,
  type OrderCreatedEvent,
  type OrderFlag,
} from "@workspace/contracts"
import type { SyncState } from "../types/sync-state"

type PricedOrder = Pick<OrderCreatedEvent, "channel" | "items">

// A device may sell from a catalog it cached before a price change: keep the sale, flag it.
function hasPriceDrift(order: PricedOrder, prices: SyncState["pricesByVariant"]): boolean {
  return order.items.some(
    (item) => prices.get(item.variantId)?.get(order.channel) !== item.unitPriceCents,
  )
}

function hasClockSkew(soldAt: number, nowMs: number): boolean {
  return soldAt > nowMs + MAX_CLOCK_SKEW_MS
}

export function findOrderFlags(
  order: PricedOrder & Pick<OrderCreatedEvent, "soldAt">,
  prices: SyncState["pricesByVariant"],
  nowMs: number,
): OrderFlag[] {
  const flags: OrderFlag[] = []
  if (hasPriceDrift(order, prices)) {
    flags.push(ORDER_FLAG.priceDrift)
  }
  if (hasClockSkew(order.soldAt, nowMs)) {
    flags.push(ORDER_FLAG.clockSkew)
  }
  return flags
}
