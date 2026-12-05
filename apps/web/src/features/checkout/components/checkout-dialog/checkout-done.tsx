import { CheckmarkCircle02Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { Button } from "@workspace/ui/components/button"
import {
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog"
import { CHECKOUT_COPY } from "../../constants/copy"

const COPY = CHECKOUT_COPY.done

// The sale is in the outbox: the folio to call the order, and a way back to an empty cart.
export function CheckoutDone({ folio }: { folio: string }) {
  return (
    <>
      <DialogHeader className="items-center text-center">
        <HugeiconsIcon
          icon={CheckmarkCircle02Icon}
          strokeWidth={2}
          className="size-10 text-primary"
        />
        <DialogTitle>{COPY.title}</DialogTitle>
        <DialogDescription>{COPY.description}</DialogDescription>
      </DialogHeader>
      <p className="flex flex-col items-center gap-1">
        <span className="text-sm text-muted-foreground">{COPY.folioLabel}</span>
        <output
          aria-label={COPY.folioLabel}
          className="font-heading text-4xl font-semibold tabular-nums"
        >
          {folio}
        </output>
      </p>
      <DialogFooter className="sm:justify-center">
        <DialogClose render={<Button className="min-h-11" />}>{COPY.newOrder}</DialogClose>
      </DialogFooter>
    </>
  )
}
