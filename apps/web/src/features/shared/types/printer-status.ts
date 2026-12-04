import type { EnumValue } from "@workspace/contracts"

export const PRINTER_PHASE = {
  ready: "ready",
  unavailable: "unavailable",
} as const

export type PrinterPhase = EnumValue<typeof PRINTER_PHASE>

// Printer setup (#12) drives this; a device starts with no printer paired.
export type PrinterStatus = { phase: PrinterPhase }
