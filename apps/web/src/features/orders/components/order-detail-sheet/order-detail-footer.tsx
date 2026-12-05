import { ChefHatIcon, PrinterIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { CHANNEL } from "@workspace/contracts"
import { Button } from "@workspace/ui/components/button"
import { SheetClose, SheetFooter } from "@workspace/ui/components/sheet"
import { cn } from "@workspace/ui/lib/utils"
import { DESTRUCTIVE_OUTLINE_CLASS } from "@/features/shared"
import { ORDERS_COPY } from "../../constants/copy"
import type { OrderDetailView } from "../../types/orders-view"

const COPY = ORDERS_COPY.detail

export interface OrderDetailActions {
  onReprintTicket: (order: OrderDetailView) => void
  onReprintKitchen: (order: OrderDetailView) => void
  onVoid: (order: OrderDetailView) => void
}

// A voided order is not reprinted: only "Cerrar".
export function VoidedOrderFooter() {
  return (
    <SheetFooter>
      <SheetClose render={<Button variant="outline" className="min-h-11" />}>
        {COPY.close}
      </SheetClose>
    </SheetFooter>
  )
}

interface OrderDetailFooterProps {
  order: OrderDetailView
  actions: OrderDetailActions
}

// DiDi Food only prints the comanda, so it is the only reprint offered there.
export function OrderDetailFooter({ order, actions }: OrderDetailFooterProps) {
  const counter = order.channel === CHANNEL.counter
  return (
    <SheetFooter className="border-t">
      <div className={cn("grid gap-2", counter && "grid-cols-2")}>
        {counter ? (
          <Button
            variant="outline"
            className="min-h-11"
            onClick={() => actions.onReprintTicket(order)}
          >
            <HugeiconsIcon icon={PrinterIcon} strokeWidth={2} data-icon="inline-start" />
            {COPY.reprintTicket}
          </Button>
        ) : null}
        <Button
          variant="outline"
          className="min-h-11"
          onClick={() => actions.onReprintKitchen(order)}
        >
          <HugeiconsIcon icon={ChefHatIcon} strokeWidth={2} data-icon="inline-start" />
          {COPY.reprintKitchen}
        </Button>
      </div>
      <Button
        variant="outline"
        className={cn("min-h-11", DESTRUCTIVE_OUTLINE_CLASS)}
        onClick={() => actions.onVoid(order)}
      >
        {COPY.void}
      </Button>
    </SheetFooter>
  )
}
