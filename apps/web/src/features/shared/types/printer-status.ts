import type { EnumValue } from "@workspace/contracts"

export const PRINTER_PHASE = {
  ready: "ready",
  unavailable: "unavailable",
  // The last job failed or the paired printer was unplugged: the owner reconnects it.
  needsReconnect: "needs_reconnect",
  // The browser showed its print dialog, so it was not started with --kiosk-printing.
  printDialogShown: "print_dialog_shown",
} as const

export type PrinterPhase = EnumValue<typeof PRINTER_PHASE>

// The printer transport (#12) drives this; a device starts with no printer paired.
export type PrinterStatus = { phase: PrinterPhase }
