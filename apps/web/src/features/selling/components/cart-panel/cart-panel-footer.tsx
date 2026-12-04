import { formatMxn } from "@workspace/contracts"
import { Button } from "@workspace/ui/components/button"
import { CardFooter } from "@workspace/ui/components/card"
import { SELL_COPY } from "../../constants/copy"

interface CartPanelFooterProps {
  totalCents: number
  ctaLabel: string
  canCheckout: boolean
  onCheckout: () => void
}

// The view's one solid magenta button.
export function CartPanelFooter({
  totalCents,
  ctaLabel,
  canCheckout,
  onCheckout,
}: CartPanelFooterProps) {
  return (
    <CardFooter className="flex flex-col gap-3 border-t">
      <div className="flex w-full items-center justify-between">
        <span className="text-sm text-muted-foreground">{SELL_COPY.cart.total}</span>
        <output className="font-heading text-xl font-semibold tabular-nums">
          {formatMxn(totalCents)}
        </output>
      </div>
      <Button className="min-h-11 w-full" disabled={!canCheckout} onClick={onCheckout}>
        {ctaLabel}
      </Button>
    </CardFooter>
  )
}
