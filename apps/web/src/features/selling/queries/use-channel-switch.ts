import type { Channel } from "@workspace/contracts"
import { useMemo, useState } from "react"
import { useCatalog } from "@/features/catalog"
import { priceCart } from "../helpers/price-cart"
import { useCartActions } from "../providers/cart-provider"
import type { Cart } from "../types/cart"
import type { PricedCart, PricedCartLine } from "../types/priced-cart"

export interface ChannelSwitch {
  // The cart repriced for the channel waiting for confirmation; null when none is.
  preview: PricedCart | null
  // Lines the new channel does not sell, which confirming removes.
  droppedLines: PricedCartLine[]
  request: (channel: Channel) => void
  confirm: () => void
  cancel: () => void
}

// An empty cart switches at once; otherwise the owner confirms the repriced cart first.
export function useChannelSwitch(cart: Cart, current: PricedCart): ChannelSwitch {
  const [pendingChannel, setPendingChannel] = useState<Channel | null>(null)
  const { switchChannel } = useCartActions()
  const pendingCatalog = useCatalog(pendingChannel ?? cart.channel).data ?? null

  const preview = useMemo(
    () =>
      pendingChannel === null || pendingCatalog === null
        ? null
        : priceCart(cart, pendingCatalog, pendingChannel),
    [cart, pendingCatalog, pendingChannel],
  )
  const droppedLines = current.lines.filter((line) =>
    preview?.unpricedLineIds.includes(line.lineId),
  )

  const request = (channel: Channel) => {
    if (channel === cart.channel) {
      return
    }
    if (cart.lines.length === 0) {
      switchChannel(channel, [])
      return
    }
    setPendingChannel(channel)
  }
  const confirm = () => {
    if (preview !== null) {
      switchChannel(preview.channel, preview.unpricedLineIds)
    }
    setPendingChannel(null)
  }
  const cancel = () => setPendingChannel(null)

  return { preview, droppedLines, request, confirm, cancel }
}
