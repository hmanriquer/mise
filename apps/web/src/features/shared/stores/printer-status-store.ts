import { createStore } from "zustand/vanilla"
import {
  INITIAL_PRINTER_STATUS,
  printerBecameReady,
  printerBecameUnavailable,
} from "../helpers/printer-status-transitions"
import type { PrinterStatus } from "../types/printer-status"

export interface PrinterStatusState {
  status: PrinterStatus
  becameReady: () => void
  becameUnavailable: () => void
  // The printer transport owns its state machine; the store mirrors it for the chips.
  statusChanged: (status: PrinterStatus) => void
}

export function createPrinterStatusStore(initial: PrinterStatus = INITIAL_PRINTER_STATUS) {
  return createStore<PrinterStatusState>()((set) => ({
    status: initial,
    becameReady: () => set({ status: printerBecameReady() }),
    becameUnavailable: () => set({ status: printerBecameUnavailable() }),
    statusChanged: (status) => set({ status }),
  }))
}

export type PrinterStatusStore = ReturnType<typeof createPrinterStatusStore>
