import type { PrinterStatus } from "@/features/shared"
import type { TicketDocument } from "./ticket-document"

export type PrinterStatusListener = (status: PrinterStatus) => void

// One way to get a ticket onto paper. Every implementation passes the shared contract tests
// in `__tests__/printer-transport-contract.ts`.
export interface PrinterTransport {
  // Pairs the printer. WebUSB needs a user gesture (a tap) to show the chooser.
  connect(): Promise<PrinterStatus>
  // The current state, restoring an earlier pairing when there is one.
  status(): Promise<PrinterStatus>
  // One print job per ticket. Rejects when the ticket did not reach the printer.
  print(doc: TicketDocument): Promise<void>
  // Fires when the state changes on its own (unplugged, plugged back in). Returns unsubscribe.
  onStatusChange(listener: PrinterStatusListener): () => void
}
