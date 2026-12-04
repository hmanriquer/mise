import type { Channel, OrderItemSnapshot, PaymentMethod } from "@workspace/contracts"
import { SYNC_FEATURE_COPY } from "../constants/copy"
import { LOCAL_ORDER_SYNC_STATE, type LocalOrder } from "../types/local-order"

const SINGLE_UNIT = 1

// One line of Inicio's "Últimos tickets"; the same shape as the home feature's RecentTicket.
export interface LocalTicket {
  id: string
  folio: string
  channel: Channel
  paymentMethod: PaymentMethod
  itemsSummary: string
  totalCents: number
  soldAt: number
  // Not on the server yet, so not in its day summary either.
  queued: boolean
}

type SummarizedItem = Pick<OrderItemSnapshot, "quantity" | "variantLabel">

// "2× Sencilla · Combinada, Malteada"
export function summarizeItems(items: readonly SummarizedItem[]): string {
  return items
    .map(({ quantity, variantLabel }) =>
      quantity === SINGLE_UNIT
        ? variantLabel
        : SYNC_FEATURE_COPY.tickets.quantity(quantity, variantLabel),
    )
    .join(SYNC_FEATURE_COPY.tickets.itemSeparator)
}

export function toLocalTicket({ id, folio, order, sync }: LocalOrder): LocalTicket {
  return {
    id,
    folio,
    channel: order.channel,
    paymentMethod: order.paymentMethod,
    itemsSummary: summarizeItems(order.items),
    totalCents: order.totalCents,
    soldAt: order.soldAt,
    queued: sync.state !== LOCAL_ORDER_SYNC_STATE.synced,
  }
}
