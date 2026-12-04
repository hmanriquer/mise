import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { PRINT_OUTCOME } from "@/features/printing"
import { useClock } from "@/features/shared"
import { ORDERS_COPY } from "../constants/copy"
import { toReprintOrder } from "../helpers/order-detail-view"
import type { OrderActions } from "../types/orders-ports"
import type { OrderDetailView } from "../types/orders-view"
import { ORDERS_QUERY_KEYS } from "./order-queries"

const REPRINT = { reprint: true } as const

export interface VoidRequest {
  orderId: string
  folio: string
  reason: string
}

// Voiding writes OrderVoided to the outbox, so it works offline and syncs later.
export function useVoidOrder(actions: OrderActions) {
  const queryClient = useQueryClient()
  const clock = useClock()
  return useMutation({
    mutationFn: ({ orderId, reason }: VoidRequest) =>
      actions.voidOrder({ orderId, reason, voidedAt: clock.now() }),
    // The outbox is local: it must not wait for the network.
    networkMode: "always",
    onSuccess: (_event, { folio }) => {
      toast.success(ORDERS_COPY.void.voided(folio))
      void queryClient.invalidateQueries({ queryKey: ORDERS_QUERY_KEYS.all })
    },
    onError: () => {
      toast.error(ORDERS_COPY.void.failed)
    },
  })
}

type PrintOne = OrderActions["printKitchenTicket"]

// A reprint never creates an order; the paper says "REIMPRESIÓN". Failures already toast.
async function reprintWith(print: PrintOne, detail: OrderDetailView) {
  const outcome = await print(toReprintOrder(detail), REPRINT)
  if (outcome === PRINT_OUTCOME.printed) {
    toast.success(ORDERS_COPY.detail.reprinted(detail.folio))
  }
}

export function useReprint(actions: OrderActions) {
  return {
    reprintCustomerTicket: (detail: OrderDetailView) =>
      reprintWith(actions.printCustomerTicket, detail),
    reprintKitchenTicket: (detail: OrderDetailView) =>
      reprintWith(actions.printKitchenTicket, detail),
  }
}
