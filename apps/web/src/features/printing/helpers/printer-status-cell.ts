import type { PrinterStatus } from "@/features/shared"
import type { PrinterStatusListener } from "../types/printer-transport"

// A transport's current state plus its listeners, notified only when the phase changes.
export function createPrinterStatusCell(initial: PrinterStatus) {
  let current = initial
  const listeners = new Set<PrinterStatusListener>()
  return {
    current: () => current,
    set(next: PrinterStatus) {
      if (next.phase === current.phase) {
        return
      }
      current = next
      for (const listener of listeners) {
        listener(next)
      }
    },
    subscribe(listener: PrinterStatusListener) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
  }
}
