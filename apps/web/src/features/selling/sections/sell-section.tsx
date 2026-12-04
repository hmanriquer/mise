import { type ReactNode, useState } from "react"
import { CHANNEL_LABELS } from "@/features/shared"
import { ChannelSwitchDialog } from "../components/channel-switch-dialog"
import { lineLabel } from "../helpers/line-label"
import { useChannelSwitch } from "../queries/use-channel-switch"
import { usePricedCart } from "../queries/use-priced-cart"
import type { PricedCart } from "../types/priced-cart"
import { SellCartSection } from "./sell-cart-section"
import { SellCatalogSection } from "./sell-catalog-section"

// What checkout (#11) gets to render its dialog over /vender.
export interface CheckoutSlotProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  cart: PricedCart
}

interface SellSectionProps {
  checkout?: (props: CheckoutSlotProps) => ReactNode
}

export function SellSection({ checkout }: SellSectionProps) {
  const { cart, catalog, isCatalogPending, pricedCart } = usePricedCart()
  const channelSwitch = useChannelSwitch(cart, pricedCart)
  const [isCheckoutOpen, setCheckoutOpen] = useState(false)
  const { preview } = channelSwitch

  return (
    <div className="flex h-full min-h-0 flex-col gap-4 p-4 lg:flex-row lg:p-6">
      <SellCatalogSection
        channel={cart.channel}
        catalog={catalog}
        isCatalogPending={isCatalogPending}
        onChannelRequest={channelSwitch.request}
      />
      <SellCartSection pricedCart={pricedCart} onCheckout={() => setCheckoutOpen(true)} />
      <ChannelSwitchDialog
        channelLabel={preview === null ? null : CHANNEL_LABELS[preview.channel]}
        newTotalCents={preview?.totalCents ?? 0}
        droppedLineLabels={channelSwitch.droppedLines.map(lineLabel)}
        onConfirm={channelSwitch.confirm}
        onCancel={channelSwitch.cancel}
      />
      {checkout?.({ open: isCheckoutOpen, onOpenChange: setCheckoutOpen, cart: pricedCart })}
    </div>
  )
}
