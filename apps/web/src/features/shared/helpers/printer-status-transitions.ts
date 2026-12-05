import { PRINTER_PHASE, type PrinterStatus } from "../types/printer-status"

export const INITIAL_PRINTER_STATUS: PrinterStatus = { phase: PRINTER_PHASE.unavailable }

export function printerBecameReady(): PrinterStatus {
  return { phase: PRINTER_PHASE.ready }
}

export function printerBecameUnavailable(): PrinterStatus {
  return { phase: PRINTER_PHASE.unavailable }
}

export function printerNeedsReconnect(): PrinterStatus {
  return { phase: PRINTER_PHASE.needsReconnect }
}

export function printerShowedDialog(): PrinterStatus {
  return { phase: PRINTER_PHASE.printDialogShown }
}
