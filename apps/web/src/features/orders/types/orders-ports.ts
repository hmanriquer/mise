import type { OrderDetail, OrderListQuery, OrderListResponse } from "@workspace/contracts"
import type { PrintOutcome, TicketOptions, TicketOrder } from "@/features/printing"
import type { LocalOrderStore, VoidDraft } from "@/features/sync"

export interface OrdersGateway {
  list(query: OrderListQuery): Promise<OrderListResponse>
  detail(orderId: string): Promise<OrderDetail>
}

// Built once in the composition root: Ky for the server, Dexie for this device's sales.
export interface OrdersDependencies {
  gateway: OrdersGateway
  localOrders: LocalOrderStore
}

// The outbox and the printer, injected so tests can fake them.
export interface OrderActions {
  // Queues OrderVoided; it syncs like a sale, online or not.
  voidOrder: (draft: VoidDraft) => Promise<unknown>
  // Never reject: a failed print becomes a toast with "Reintentar".
  printKitchenTicket: (order: TicketOrder, options: TicketOptions) => Promise<PrintOutcome>
  printCustomerTicket: (order: TicketOrder, options: TicketOptions) => Promise<PrintOutcome>
}
