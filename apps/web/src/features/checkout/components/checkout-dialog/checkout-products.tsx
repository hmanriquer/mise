import { formatMxn } from "@workspace/contracts"
import { Separator } from "@workspace/ui/components/separator"
import { useId } from "react"
import {
  LineQuantityStepper,
  lineLabel,
  type PricedCartLine,
  useCartActions,
} from "@/features/selling"
import { CHECKOUT_COPY } from "../../constants/copy"

interface CheckoutProductsProps {
  lines: PricedCartLine[]
  totalCents: number
}

const COPY = CHECKOUT_COPY.products

// The cart as it will be sold; quantities can still be fixed here without going back.
export function CheckoutProducts({ lines, totalCents }: CheckoutProductsProps) {
  const actions = useCartActions()
  const titleId = useId()

  return (
    <section className="flex flex-col gap-4" aria-labelledby={titleId}>
      <h3 id={titleId} className="font-heading text-sm font-medium">
        {COPY.title}
      </h3>
      <ul className="flex flex-col gap-4">
        {lines.map((line) => {
          const label = lineLabel(line)
          return (
            <li key={line.lineId} className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-medium">{label}</p>
                <p className="text-xs text-muted-foreground tabular-nums">
                  {COPY.unitPrice(line.quantity, formatMxn(line.unitPriceCents))}
                </p>
              </div>
              <LineQuantityStepper
                label={label}
                quantity={line.quantity}
                onDecrement={() => actions.decrementLine(line.lineId)}
                onIncrement={() => actions.incrementLine(line.lineId)}
              />
            </li>
          )
        })}
      </ul>
      <Separator />
      <div className="flex items-center justify-between">
        <span className="text-sm">{COPY.total}</span>
        <output
          aria-label={COPY.total}
          className="font-heading text-2xl font-semibold tabular-nums"
        >
          {formatMxn(totalCents)}
        </output>
      </div>
    </section>
  )
}
