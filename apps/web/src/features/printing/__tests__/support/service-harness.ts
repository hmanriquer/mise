import { vi } from "vitest"
import {
  createPrintingService,
  type PrintingServiceDependencies,
} from "../../helpers/create-printing-service"
import { createPrinterTransportSelector } from "../../helpers/printer-transport-selector"
import type { PrintNotifier } from "../../types/print-notifier"
import { PRINTER_ADAPTER, type PrinterAdapter } from "../../types/printer-config"
import type { PrinterTransport } from "../../types/printer-transport"
import { createInMemoryPrinterConfigStore } from "./in-memory-printer-config-store"
import { buildProfile } from "./ticket-fixtures"

interface ServiceHarnessOptions {
  transport: PrinterTransport
  notifier?: PrintNotifier
  loadProfile?: PrintingServiceDependencies["loadProfile"]
  defaultAdapter?: PrinterAdapter
  webUsbAvailable?: boolean
}

export function createRecordingNotifier() {
  return { printFailed: vi.fn(), printDialogShown: vi.fn() } satisfies PrintNotifier
}

// The service over one transport, whatever adapter is chosen.
export function createServiceHarness({
  transport,
  notifier,
  loadProfile,
  defaultAdapter = PRINTER_ADAPTER.kioskBrowserPrint,
  webUsbAvailable = true,
}: ServiceHarnessOptions) {
  const reportStatus = vi.fn()
  // Records every notice unless the test passes a real notifier.
  const recording = createRecordingNotifier()
  const configStore = createInMemoryPrinterConfigStore()
  const selector = createPrinterTransportSelector({
    configStore,
    defaultAdapter,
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
    webUsbAvailable,
  })
  return { service, reportStatus, notifier: recording, configStore }
}
