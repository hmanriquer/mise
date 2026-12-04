import { type PrinterStatus, systemClock } from "@/features/shared"
import { DEFAULT_TICKET_PROFILE } from "../constants/ticket-profile"
import { PRINTER_ADAPTER, type PrinterConfigStore } from "../types/printer-config"
import type { LoadTicketProfile } from "../types/ticket-profile"
import { createBrowserPrintFrameFactory } from "./create-browser-print-frame"
import { createPrintingService } from "./create-printing-service"
import { createToastPrintNotifier } from "./create-toast-print-notifier"
import { detectPrinterAdapter } from "./detect-printer-adapter"
import { encodeEscPosLazily } from "./encode-esc-pos-lazily"
import { createKioskBrowserPrintTransport } from "./kiosk-browser-print-transport"
import { createPrinterTransportSelector } from "./printer-transport-selector"
import { createWebUsbTransport } from "./web-usb-transport"

export interface BrowserPrintingDependencies {
  configStore: PrinterConfigStore
  reportStatus: (status: PrinterStatus) => void
  // The business profile from the settings API; the seeded one when left out.
  loadProfile?: LoadTicketProfile
}

const loadDefaultProfile: LoadTicketProfile = async () => DEFAULT_TICKET_PROFILE

// Composition root for printing: the only place that touches the real document and WebUSB.
export function createBrowserPrintingService(
  target: Window,
  { configStore, reportStatus, loadProfile = loadDefaultProfile }: BrowserPrintingDependencies,
) {
  const createKiosk = () =>
    createKioskBrowserPrintTransport({
      createPrintFrame: createBrowserPrintFrameFactory(target.document),
      clock: systemClock,
    })
  const webUsbAvailable = "usb" in target.navigator
  const createWebUsb = () =>
    // Browsers without WebUSB (Firefox, Safari) can only print through the print dialog.
    webUsbAvailable
      ? createWebUsbTransport({ usb: target.navigator.usb, encode: encodeEscPosLazily })
      : createKiosk()
  const selector = createPrinterTransportSelector({
    configStore,
    defaultAdapter: detectPrinterAdapter(target.navigator),
    factories: {
      [PRINTER_ADAPTER.kioskBrowserPrint]: createKiosk,
      [PRINTER_ADAPTER.webUsb]: createWebUsb,
    },
  })
  return createPrintingService({
    selector,
    notifier: createToastPrintNotifier(),
    loadProfile,
    reportStatus,
    webUsbAvailable,
  })
}
