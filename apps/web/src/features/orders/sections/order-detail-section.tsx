import { useState } from "react"
import { type OrderDetailActions, OrderDetailSheet } from "../components/order-detail-sheet"
import { VoidOrderDialog } from "../components/void-order-dialog"
import { useReprint, useVoidOrder } from "../queries/order-actions"
import { useOrderDetail } from "../queries/order-detail-query"
import type { OrderActions } from "../types/orders-ports"
import type { OrderDetailView, OrdersView } from "../types/orders-view"

interface OrderDetailSectionProps {
  orderId: string
  view: OrdersView
  actions: OrderActions
  onClose: () => void
}

// The open order's sheet, its reprints and the void confirmation over it.
export function OrderDetailSection({ orderId, view, actions, onClose }: OrderDetailSectionProps) {
  const state = useOrderDetail({ orderId, today: view.today, offline: view.offline })
  const voidOrder = useVoidOrder(actions)
  const reprint = useReprint(actions)
  const [voiding, setVoiding] = useState<OrderDetailView | null>(null)
  const sheetActions: OrderDetailActions = {
    onReprintTicket: (order) => void reprint.reprintCustomerTicket(order),
    onReprintKitchen: (order) => void reprint.reprintKitchenTicket(order),
    onVoid: setVoiding,
  }

  return (
    <>
      <OrderDetailSheet state={state} onClose={onClose} actions={sheetActions} />
      {voiding === null ? null : (
        <VoidOrderDialog
          key={voiding.id}
          folio={voiding.folio}
          submitting={voidOrder.isPending}
          onOpenChange={(open) => {
            if (!open) setVoiding(null)
          }}
          onConfirm={(reason) =>
            voidOrder.mutate(
              { orderId: voiding.id, folio: voiding.folio, reason },
              { onSuccess: () => setVoiding(null) },
            )
          }
        />
      )}
    </>
  )
}
