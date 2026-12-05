import { SYNC_RESULT } from "@workspace/contracts"
import { SHARED_COPY } from "../constants/copy"
import {
  SYNC_COPY,
  SYNC_DETAILS_COPY,
  SYNC_EVENT_LABELS,
  SYNC_REJECTION_COPY,
} from "../constants/sync-copy"
import { PRINTER_PHASE, type PrinterStatus } from "../types/printer-status"
import { SYNC_DISPLAY, type SyncAttentionItem, type SyncStatus } from "../types/sync-status"
import { toSyncDisplay } from "./sync-status-transitions"

const EMPTY_QUEUE = 0

const FIXED_SYNC_LABELS = {
  [SYNC_DISPLAY.synced]: SYNC_COPY.synced,
  [SYNC_DISPLAY.attention]: SYNC_COPY.attention,
  [SYNC_DISPLAY.deviceRevoked]: SYNC_COPY.deviceRevoked,
} as const

export function describeSyncStatus(status: SyncStatus): string {
  const display = toSyncDisplay(status)
  if (display === SYNC_DISPLAY.offline) {
    return status.queuedCount === EMPTY_QUEUE
      ? SYNC_COPY.offline
      : SYNC_COPY.offlineQueued(status.queuedCount)
  }
  if (display === SYNC_DISPLAY.pending) {
    return SYNC_COPY.pending(status.queuedCount)
  }
  return FIXED_SYNC_LABELS[display]
}

export function describeSyncDetails(status: SyncStatus): string {
  return SYNC_DETAILS_COPY[toSyncDisplay(status)]
}

// "A-045" for an order, otherwise its kind ("Gasto").
export function describeAttentionSubject(item: SyncAttentionItem): string {
  return item.folio ?? SYNC_EVENT_LABELS[item.eventType]
}

export function describeAttentionReason(item: SyncAttentionItem): string {
  if (item.reason !== null) {
    return SYNC_REJECTION_COPY[item.reason]
  }
  return item.result === SYNC_RESULT.conflict ? SYNC_COPY.conflict : SYNC_COPY.rejectedWithoutReason
}

const PRINTER_LABEL_BY_PHASE = {
  [PRINTER_PHASE.ready]: SHARED_COPY.printer.ready,
  [PRINTER_PHASE.unavailable]: SHARED_COPY.printer.unavailable,
  [PRINTER_PHASE.needsReconnect]: SHARED_COPY.printer.needsReconnect,
  [PRINTER_PHASE.printDialogShown]: SHARED_COPY.printer.printDialogShown,
} as const

export function describePrinterStatus(status: PrinterStatus): string {
  return PRINTER_LABEL_BY_PHASE[status.phase]
}
