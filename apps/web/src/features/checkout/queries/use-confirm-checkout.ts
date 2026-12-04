import { useCartActions } from "@/features/selling"
import { useClock } from "@/features/shared"
import type { EnqueuedOrder } from "@/features/sync"
import { buildOrderDraft } from "../helpers/build-order-draft"
import { toCheckoutFailure } from "../helpers/to-checkout-failure"
import type { CheckoutStore } from "../stores/checkout-store"
import type { CheckoutPorts } from "../types/checkout-ports"
import type { CheckoutSale } from "../types/checkout-sale"

// Confirm: outbox first (online or not), then the cart empties and the folio shows. Printing
// starts last and is not awaited, so it never blocks or undoes the sale.
export function useConfirmCheckout(store: CheckoutStore, ports: CheckoutPorts) {
  const clock = useClock()
  const { clearCart } = useCartActions()

  return async (sale: CheckoutSale) => {
    const { actions } = store.getState()
    if (!actions.beginSubmit()) {
      return
    }
    let enqueued: EnqueuedOrder
    try {
      enqueued = await ports.recordSale(buildOrderDraft(sale, clock.now()))
    } catch (error) {
      actions.failSale(toCheckoutFailure(error))
      return
    }
    clearCart()
    actions.completeSale(enqueued.folio)
    void ports.printTickets({ ...enqueued.event, folio: enqueued.folio })
  }
}
