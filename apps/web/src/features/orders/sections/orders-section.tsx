import { useMemo } from "react"
import { usePrinting } from "@/features/printing"
import { useOutbox } from "@/features/sync"
import type { OrderActions } from "../types/orders-ports"
import { OrdersSectionView, type OrdersSectionViewProps } from "./orders-section-view"

// Pedidos with the real outbox and printer from the composition root.
export function OrdersSection(props: Omit<OrdersSectionViewProps, "actions">) {
  const outbox = useOutbox()
  const printing = usePrinting()
  const actions = useMemo<OrderActions>(
    () => ({
      voidOrder: outbox.enqueueVoid,
      printKitchenTicket: printing.printKitchenTicket,
      printCustomerTicket: printing.printCustomerTicket,
    }),
    [outbox, printing],
  )
  return <OrdersSectionView {...props} actions={actions} />
}
