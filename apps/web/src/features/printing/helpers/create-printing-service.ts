import { PRINTER_PHASE, type PrinterPhase, type PrinterStatus } from "@/features/shared"
import { SAMPLE_TICKET_ORDER } from "../constants/sample-ticket"
import { DEFAULT_TICKET_PROFILE } from "../constants/ticket-profile"
import type { PrintNotifier } from "../types/print-notifier"
import { PRINT_OUTCOME, type PrintOutcome } from "../types/print-outcome"
import type { PrinterAdapter } from "../types/printer-config"
import type { PrinterTransport } from "../types/printer-transport"
import { TICKET_KIND, type TicketDocument } from "../types/ticket-document"
import type { TicketOptions, TicketOrder } from "../types/ticket-order"
import type { LoadTicketProfile, TicketProfile } from "../types/ticket-profile"
import { buildCustomerTicket } from "./build-customer-ticket"
import { buildKitchenTicket } from "./build-kitchen-ticket"
import type { PrinterTransportSelector } from "./printer-transport-selector"
import { buildSampleTicket } from "./sample-ticket"
import { selectOrderTickets } from "./select-order-tickets"

export interface PrintingServiceDependencies {
  selector: PrinterTransportSelector
  notifier: PrintNotifier
  loadProfile: LoadTicketProfile
  // Mirrors the transport's state into the shell's printer chip.
  reportStatus: (status: PrinterStatus) => void
  // Whether this browser has WebUSB at all (Firefox and Safari do not).
  webUsbAvailable: boolean
}

// Printing never blocks or undoes a sale: nothing here rejects into the caller. A failure
// becomes a "No se pudo imprimir" toast whose "Reintentar" prints only what is missing.
export function createPrintingService(deps: PrintingServiceDependencies) {
  let lastPhase: PrinterPhase | null = null
  let stopWatching = () => {}

  function mirror(status: PrinterStatus) {
    const dialogAppeared =
      status.phase === PRINTER_PHASE.printDialogShown && lastPhase !== status.phase
    lastPhase = status.phase
    deps.reportStatus(status)
    if (dialogAppeared) {
      deps.notifier.printDialogShown()
    }
  }

  // Best effort: when the state cannot be read the chip keeps its last value, and a failed job
  // has already raised its toast.
  async function syncStatus(transport: PrinterTransport) {
    try {
      mirror(await transport.status())
    } catch {
      return
    }
  }

  async function watch(transport: PrinterTransport) {
    stopWatching()
    stopWatching = transport.onStatusChange(mirror)
    await syncStatus(transport)
  }

  async function profileOrDefault(): Promise<TicketProfile> {
    try {
      return await deps.loadProfile()
    } catch {
      return DEFAULT_TICKET_PROFILE
    }
  }

  async function printTickets(folio: string, docs: TicketDocument[]): Promise<PrintOutcome> {
    const printed: TicketDocument[] = []
    try {
      await printInOrder(await deps.selector.current(), docs, printed)
      return PRINT_OUTCOME.printed
    } catch {
      const missing = docs.filter((doc) => !printed.includes(doc))
      deps.notifier.printFailed(folio, () => void printTickets(folio, missing))
      return PRINT_OUTCOME.failed
    }
  }

  // Stops at the first failure: the tickets after it would fail the same way.
  async function printInOrder(
    transport: PrinterTransport,
    docs: TicketDocument[],
    printed: TicketDocument[],
  ) {
    try {
      for (const doc of docs) {
        await transport.print(doc)
        printed.push(doc)
      }
    } finally {
      await syncStatus(transport)
    }
  }

  return {
    async printOrderTickets(order: TicketOrder, options: TicketOptions = {}) {
      const docs = selectOrderTickets(order, await profileOrDefault(), options)
      return printTickets(order.folio, docs)
    },
    // Pedidos (#13) reprints one ticket on request, whatever the profile prints after a sale.
    async printKitchenTicket(order: TicketOrder, options: TicketOptions = {}) {
      return printTickets(order.folio, [buildKitchenTicket(order, options)])
    },
    async printCustomerTicket(order: TicketOrder, options: TicketOptions = {}) {
      const profile = await profileOrDefault()
      return printTickets(order.folio, [buildCustomerTicket(order, profile, options)])
    },
    // Starts mirroring the printer state (plug/unplug) into the chip. Returns stop.
    async start() {
      await watch(await deps.selector.current())
      return () => stopWatching()
    },
    // Ajustes → Impresora: the sample customer ticket, with this business's own texts.
    async printTestTicket() {
      const sample = buildSampleTicket(TICKET_KIND.customer, await profileOrDefault())
      return printTickets(SAMPLE_TICKET_ORDER.folio, [sample])
    },
    // Pairs the printer; must run from a tap (WebUSB chooser).
    async connectPrinter() {
      mirror(await (await deps.selector.current()).connect())
    },
    async chooseAdapter(adapter: PrinterAdapter) {
      await watch(await deps.selector.choose(adapter))
    },
    adapter: () => deps.selector.adapter(),
    // What this platform uses when nothing is stored.
    detectedAdapter: () => deps.selector.defaultAdapter,
    webUsbAvailable: () => deps.webUsbAvailable,
  }
}

export type PrintingService = ReturnType<typeof createPrintingService>
