import { vi } from "vitest"
import {
  createPrintingService,
  type PrintingServiceDependencies,
} from "../../helpers/create-printing-service"
import { createInMemoryPrinterConfigStore } from "../../helpers/in-memory-printer-config-store"
import { createPrinterTransportSelector } from "../../helpers/printer-transport-selector"
import type { PrintNotifier } from "../../types/print-notifier"
import { PRINTER_ADAPTER } from "../../types/printer-config"
import type { PrinterTransport } from "../../types/printer-transport"
import { buildProfile } from "./ticket-fixtures"

interface ServiceHarnessOptions {
  transport: PrinterTransport
  notifier?: PrintNotifier
  loadProfile?: PrintingServiceDependencies["loadProfile"]
}

export function createRecordingNotifier() {
  return { printFailed: vi.fn(), printDialogShown: vi.fn() } satisfies PrintNotifier
}

// The service over one transport, whatever the platform default is.
export function createServiceHarness({ transport, notifier, loadProfile }: ServiceHarnessOptions) {
  const reportStatus = vi.fn()
  // Records every notice unless the test passes a real notifier.
  const recording = createRecordingNotifier()
  const selector = createPrinterTransportSelector({
    configStore: createInMemoryPrinterConfigStore(),
    defaultAdapter: PRINTER_ADAPTER.kioskBrowserPrint,
    factories: {
      [PRINTER_ADAPTER.kioskBrowserPrint]: () => transport,
      [PRINTER_ADAPTER.webUsb]: () => transport,
    },
  })
  const service = createPrintingService({
    selector,
    notifier: notifier ?? recording,
    loadProfile: loadProfile ?? (async () => buildProfile()),
    reportStatus,
  })
  return { service, reportStatus, notifier: recording }
}
