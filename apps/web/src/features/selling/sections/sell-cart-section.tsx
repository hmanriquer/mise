import { CHANNEL, formatMxn } from "@workspace/contracts"
import { CHANNEL_LABELS } from "@/features/shared"
import { CartPanel } from "../components/cart-panel"
import { SELL_COPY } from "../constants/copy"
import type { PricedCart } from "../types/priced-cart"

interface SellCartSectionProps {
  pricedCart: PricedCart
  onCheckout: () => void
}

// DiDi Food is a manual record, so its CTA registers instead of charging.
function ctaLabel({ channel, totalCents }: PricedCart): string {
  const total = formatMxn(totalCents)
  return channel === CHANNEL.didiFood ? SELL_COPY.cta.didiFood(total) : SELL_COPY.cta.counter(total)
}

export function SellCartSection({ pricedCart, onCheckout }: SellCartSectionProps) {
  return (
    <CartPanel.Root>
      <CartPanel.Header
        channelLabel={CHANNEL_LABELS[pricedCart.channel]}
        itemCount={pricedCart.itemCount}
      />
      <CartPanel.Lines lines={pricedCart.lines} />
      <CartPanel.Footer
        totalCents={pricedCart.totalCents}
        ctaLabel={ctaLabel(pricedCart)}
        canCheckout={pricedCart.lines.length > 0}
        onCheckout={onCheckout}
      />
    </CartPanel.Root>
  )
}
