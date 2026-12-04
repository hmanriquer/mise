import {
  type Clock,
  printerBecameReady,
  printerNeedsReconnect,
  printerShowedDialog,
} from "@/features/shared"
import { KIOSK_DIALOG_MIN_ELAPSED_MS } from "../constants/kiosk"
import type { CreatePrintFrame, PrintFrame } from "../types/print-frame"
import type { PrinterTransport } from "../types/printer-transport"
import type { TicketDocument } from "../types/ticket-document"
import { createPrinterStatusCell } from "./printer-status-cell"
import { toHtml58mm } from "./to-html-58mm"

export interface KioskBrowserPrintDependencies {
  createPrintFrame: CreatePrintFrame
  clock: Clock
}

// Windows PC: the vendor driver prints a 58 mm HTML ticket. A page cannot read the Windows
// print queue, so this transport assumes the printer is there; the owner retries from the
// toast when no ticket comes out (ADR 0001, "Silent failure on Windows").
export function createKioskBrowserPrintTransport({
  createPrintFrame,
  clock,
}: KioskBrowserPrintDependencies): PrinterTransport {
  const status = createPrinterStatusCell(printerBecameReady())

  function printAndTime(frame: PrintFrame) {
    const startedAt = clock.now()
    frame.print()
    const dialogWasShown = clock.now() - startedAt >= KIOSK_DIALOG_MIN_ELAPSED_MS
    status.set(dialogWasShown ? printerShowedDialog() : printerBecameReady())
  }

  // One frame, so one print job, per ticket.
  async function print(doc: TicketDocument) {
    let frame: PrintFrame | null = null
    try {
      frame = await createPrintFrame(toHtml58mm(doc))
      printAndTime(frame)
    } catch (error) {
      status.set(printerNeedsReconnect())
      throw error
    } finally {
      frame?.remove()
    }
  }

  return {
    connect: async () => status.current(),
    status: async () => status.current(),
    print,
    onStatusChange: status.subscribe,
  }
}
