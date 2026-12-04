import {
  type PrinterConfig,
  type PrinterConfigStore,
  printerConfigSchema,
} from "../../types/printer-config"

// Keeps the choice in memory, for tests; the app stores it in Dexie (`printerConfig`).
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
