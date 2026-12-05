import type { TicketDocument } from "./ticket-document"

// Turns a ticket into printer bytes. Async so the ESC/POS encoder loads only on devices that
// print over WebUSB, and never in tests that do not need it.
export type EncodeTicket = (doc: TicketDocument) => Promise<Uint8Array>
