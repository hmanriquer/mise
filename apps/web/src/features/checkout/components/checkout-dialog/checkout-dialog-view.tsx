import { Dialog, DialogContent } from "@workspace/ui/components/dialog"
import { useState } from "react"
import { useStore } from "zustand"
import type { CheckoutSlotProps } from "@/features/selling"
import { useConfirmCheckout } from "../../queries/use-confirm-checkout"
import { createCheckoutStore } from "../../stores/checkout-store"
import { CHECKOUT_PHASE } from "../../types/checkout-flow"
import type { CheckoutPorts } from "../../types/checkout-ports"
import { CheckoutDone } from "./checkout-done"
import { CheckoutForm } from "./checkout-form"

interface CheckoutDialogViewProps extends CheckoutSlotProps {
  ports: CheckoutPorts
}

// Mounted only while the dialog is open, so every checkout starts with a fresh flow and form.
function CheckoutSession({ cart, ports }: Pick<CheckoutDialogViewProps, "cart" | "ports">) {
  const [store] = useState(createCheckoutStore)
  const flow = useStore(store, (state) => state.flow)
  const confirm = useConfirmCheckout(store, ports)

  if (flow.phase === CHECKOUT_PHASE.done) {
    return <CheckoutDone folio={flow.folio} />
  }
  return <CheckoutForm cart={cart} flow={flow} onConfirm={(sale) => void confirm(sale)} />
}

// A dialog over /vender, not a route.
export function CheckoutDialogView({ open, onOpenChange, cart, ports }: CheckoutDialogViewProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100svh-2rem)] overflow-y-auto sm:max-w-3xl">
        <CheckoutSession cart={cart} ports={ports} />
      </DialogContent>
    </Dialog>
  )
}
