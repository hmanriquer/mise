import {
  type PrinterConfig,
  type PrinterConfigStore,
  printerConfigSchema,
} from "../types/printer-config"

// Keeps the choice for the session only; the Dexie-backed store replaces it in the app.
export function createInMemoryPrinterConfigStore(
  initial: PrinterConfig | null = null,
): PrinterConfigStore {
  let stored = initial
  return {
    load: async () => stored,
    save: async (config) => {
      stored = printerConfigSchema.parse(config)
    },
  }
}
