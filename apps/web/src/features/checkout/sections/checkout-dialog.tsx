import { useMemo } from "react"
import { usePrinting } from "@/features/printing"
import type { CheckoutSlotProps } from "@/features/selling"
import { useOutbox } from "@/features/sync"
import { CheckoutDialogView } from "../components/checkout-dialog"
import type { CheckoutPorts } from "../types/checkout-ports"

// Checkout over /vender with the real outbox and printer from the composition root.
export function CheckoutDialog(props: CheckoutSlotProps) {
  const outbox = useOutbox()
  const printing = usePrinting()
  const ports = useMemo<CheckoutPorts>(
    () => ({ recordSale: outbox.enqueueOrder, printTickets: printing.printOrderTickets }),
    [outbox, printing],
  )
  return <CheckoutDialogView {...props} ports={ports} />
}
