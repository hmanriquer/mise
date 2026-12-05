import { ShoppingCart01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { CardContent } from "@workspace/ui/components/card"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@workspace/ui/components/empty"
import { SELL_COPY } from "../../constants/copy"
import type { PricedCartLine } from "../../types/priced-cart"
import { CartPanelLine } from "./cart-panel-line"

interface CartPanelLinesProps {
  lines: readonly PricedCartLine[]
}

export function CartPanelLines({ lines }: CartPanelLinesProps) {
  if (lines.length === 0) {
    return (
      <CardContent className="flex flex-1">
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <HugeiconsIcon icon={ShoppingCart01Icon} strokeWidth={2} />
            </EmptyMedia>
            <EmptyTitle>{SELL_COPY.cart.empty}</EmptyTitle>
            <EmptyDescription>{SELL_COPY.cart.emptyDescription}</EmptyDescription>
          </EmptyHeader>
        </Empty>
      </CardContent>
    )
  }
  return (
    <CardContent className="min-h-0 flex-1 overflow-auto">
      <ul className="flex flex-col gap-3">
        {lines.map((line) => (
          <CartPanelLine key={line.lineId} line={line} />
        ))}
      </ul>
    </CardContent>
  )
}
