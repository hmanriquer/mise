import { SHARED_COPY } from "../constants/copy"
import { PRINTER_PHASE, type PrinterStatus } from "../types/printer-status"
import { SYNC_PHASE, type SyncStatus } from "../types/sync-status"

const EMPTY_QUEUE = 0

export function describeSyncStatus(status: SyncStatus): string {
  if (status.phase === SYNC_PHASE.synced) {
    return SHARED_COPY.sync.synced
  }
  if (status.phase === SYNC_PHASE.pending) {
    return SHARED_COPY.sync.pending(status.queuedCount)
  }
  return status.queuedCount === EMPTY_QUEUE
    ? SHARED_COPY.sync.offline
    : SHARED_COPY.sync.offlineQueued(status.queuedCount)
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
