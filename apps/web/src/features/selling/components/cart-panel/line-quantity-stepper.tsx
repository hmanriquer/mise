import { MinusSignIcon, PlusSignIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { ORDER_MIN_QUANTITY } from "@workspace/contracts"
import { Button } from "@workspace/ui/components/button"
import { ButtonGroup, ButtonGroupText } from "@workspace/ui/components/button-group"
import { SELL_COPY } from "../../constants/copy"

interface LineQuantityStepperProps {
  label: string
  quantity: number
  onDecrement: () => void
  onIncrement: () => void
}

export function LineQuantityStepper({
  label,
  quantity,
  onDecrement,
  onIncrement,
}: LineQuantityStepperProps) {
  return (
    <ButtonGroup>
      <Button
        variant="outline"
        size="icon"
        className="min-h-11 min-w-11"
        aria-label={SELL_COPY.cart.decrement(label)}
        disabled={quantity <= ORDER_MIN_QUANTITY}
        onClick={onDecrement}
      >
        <HugeiconsIcon icon={MinusSignIcon} strokeWidth={2} />
      </Button>
      <ButtonGroupText
        render={<output aria-label={SELL_COPY.cart.quantity(label)} />}
        className="min-h-11 min-w-11 justify-center bg-transparent font-normal text-muted-foreground tabular-nums"
      >
        {quantity}
      </ButtonGroupText>
      <Button
        variant="outline"
        size="icon"
        className="min-h-11 min-w-11"
        aria-label={SELL_COPY.cart.increment(label)}
        onClick={onIncrement}
      >
        <HugeiconsIcon icon={PlusSignIcon} strokeWidth={2} />
      </Button>
    </ButtonGroup>
  )
}
