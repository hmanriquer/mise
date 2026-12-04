import { Delete02Icon, NoteEditIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { formatMxn, LONG_TEXT_MAX_LENGTH } from "@workspace/contracts"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { useState } from "react"
import { SELL_COPY } from "../../constants/copy"
import { hasOwnVariantLabel, lineLabel } from "../../helpers/line-label"
import { useCartActions } from "../../providers/cart-provider"
import type { PricedCartLine } from "../../types/priced-cart"
import { LineQuantityStepper } from "./line-quantity-stepper"

interface CartPanelLineProps {
  line: PricedCartLine
}

export function CartPanelLine({ line }: CartPanelLineProps) {
  const actions = useCartActions()
  const [isNoteOpen, setNoteOpen] = useState(line.note !== "")
  const label = lineLabel(line)

  return (
    <li className="flex flex-col gap-2">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium">{line.productName}</p>
          {hasOwnVariantLabel(line) ? (
            <p className="text-xs text-muted-foreground">{line.variantLabel}</p>
          ) : null}
          <p className="text-sm tabular-nums">{formatMxn(line.unitPriceCents)}</p>
        </div>
        <div className="flex items-center gap-1">
          <LineQuantityStepper
            label={label}
            quantity={line.quantity}
            onDecrement={() => actions.decrementLine(line.lineId)}
            onIncrement={() => actions.incrementLine(line.lineId)}
          />
          <Button
            variant="ghost"
            size="icon"
            className="min-h-11 min-w-11"
            aria-label={SELL_COPY.cart.toggleNote(label)}
            aria-expanded={isNoteOpen}
            onClick={() => setNoteOpen((open) => !open)}
          >
            <HugeiconsIcon icon={NoteEditIcon} strokeWidth={2} />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="min-h-11 min-w-11"
            aria-label={SELL_COPY.cart.remove(label)}
            onClick={() => actions.removeLine(line.lineId)}
          >
            <HugeiconsIcon icon={Delete02Icon} strokeWidth={2} />
          </Button>
        </div>
      </div>
      {isNoteOpen ? (
        <Input
          aria-label={SELL_COPY.cart.toggleNote(label)}
          placeholder={SELL_COPY.cart.notePlaceholder}
          maxLength={LONG_TEXT_MAX_LENGTH}
          value={line.note}
          onChange={(event) => actions.setLineNote(line.lineId, event.target.value)}
          className="min-h-11"
        />
      ) : null}
    </li>
  )
}
