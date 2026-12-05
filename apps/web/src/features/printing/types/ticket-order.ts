import type { OrderCreatedEvent } from "@workspace/contracts"

// The sale as the tickets need it: the OrderCreated snapshot plus the device folio
// (`formatFolio(deviceCode, folioSeq)`), which the event itself does not carry.
export type TicketOrder = Pick<
  OrderCreatedEvent,
  | "channel"
  | "paymentMethod"
  | "items"
  | "totalCents"
  | "cashReceivedCents"
  | "changeCents"
  | "externalRef"
  | "customerName"
  | "note"
  | "soldAt"
> & { folio: string }

export interface TicketOptions {
  // History (#13) reprints a past sale; the ticket says so.
  reprint?: boolean
}
