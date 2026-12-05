import type { PrinterAdapter, PrinterConfigStore } from "../types/printer-config"
import type { PrinterTransport } from "../types/printer-transport"

// Factories, not instances: building a transport can touch device APIs (WebUSB listeners),
// so only the one this device uses is ever built.
export type PrinterTransportFactories = Record<PrinterAdapter, () => PrinterTransport>

export interface PrinterTransportSelectorDependencies {
  configStore: PrinterConfigStore
  defaultAdapter: PrinterAdapter
  factories: PrinterTransportFactories
}

// The platform default (Android → WebUSB, else kiosk) unless this device stored an override.
export function createPrinterTransportSelector({
  configStore,
  defaultAdapter,
  factories,
}: PrinterTransportSelectorDependencies) {
  const built = new Map<PrinterAdapter, PrinterTransport>()
  let chosen: PrinterAdapter | null = null

  function transportFor(adapter: PrinterAdapter): PrinterTransport {
    const existing = built.get(adapter)
    if (existing !== undefined) {
      return existing
    }
    const transport = factories[adapter]()
    built.set(adapter, transport)
    return transport
  }

  // An unreadable stored choice falls back to the platform default rather than to no printer.
  async function storedAdapter(): Promise<PrinterAdapter | null> {
    try {
      return (await configStore.load())?.adapter ?? null
    } catch {
      return null
    }
  }

  async function adapter(): Promise<PrinterAdapter> {
    chosen ??= (await storedAdapter()) ?? defaultAdapter
    return chosen
  }

  return {
    defaultAdapter,
    adapter,
    current: async () => transportFor(await adapter()),
    choose: async (next: PrinterAdapter) => {
      await configStore.save({ adapter: next })
      chosen = next
      return transportFor(next)
    },
  }
}

export type PrinterTransportSelector = ReturnType<typeof createPrinterTransportSelector>
