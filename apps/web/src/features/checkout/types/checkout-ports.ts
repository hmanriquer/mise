import type { TicketOrder } from "@/features/printing"
import type { EnqueuedOrder, OrderDraft } from "@/features/sync"

// What checkout needs from the outbox and the printer, injected so tests can fake them.
export interface CheckoutPorts {
  // Writes the sale to the outbox and returns it with its folio.
  recordSale: (draft: OrderDraft) => Promise<EnqueuedOrder>
  // Never rejects: a failed print becomes a toast with "Reintentar".
  printTickets: (order: TicketOrder) => Promise<unknown>
}
