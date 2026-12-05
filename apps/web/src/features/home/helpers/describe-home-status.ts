import {
  CHANNEL_LABELS,
  PAYMENT_METHOD_LABELS,
  PRINTER_PHASE,
  type PrinterStatus,
  queuedCountOf,
  type SyncStatus,
} from "@/features/shared"
import { HOME_COPY } from "../constants/copy"
import type { RecentTicket } from "../types/today"

const EMPTY_QUEUE = 0
const SENTENCE_SEPARATOR = " "

export function describeDeviceReadiness(sync: SyncStatus, printer: PrinterStatus): string {
  const queuedCount = queuedCountOf(sync)
  const queueSentence =
    queuedCount === EMPTY_QUEUE
      ? HOME_COPY.deviceStatus.queueEmpty
      : HOME_COPY.deviceStatus.queued(queuedCount)
  const printerSentence =
    printer.phase === PRINTER_PHASE.ready
      ? HOME_COPY.deviceStatus.printerReady
      : HOME_COPY.deviceStatus.printerUnavailable
  return [queueSentence, printerSentence].join(SENTENCE_SEPARATOR)
}

export function describeOfflineImpact(printer: PrinterStatus): string {
  if (printer.phase !== PRINTER_PHASE.ready) {
    return HOME_COPY.offline.description
  }
  return [HOME_COPY.offline.description, HOME_COPY.offline.printerStillReady].join(
    SENTENCE_SEPARATOR,
  )
}

// "Mostrador · Efectivo · Sencilla · Queso, Papas a la francesa"
export function describeTicket(ticket: RecentTicket): string {
  return [
    CHANNEL_LABELS[ticket.channel],
    PAYMENT_METHOD_LABELS[ticket.paymentMethod],
    ticket.itemsSummary,
  ].join(HOME_COPY.tickets.metaSeparator)
}
