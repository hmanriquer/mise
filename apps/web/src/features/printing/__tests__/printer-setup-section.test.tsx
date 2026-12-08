import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { act, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { Toaster } from "@workspace/ui/components/sonner"
import { toast } from "sonner"
import { afterEach, describe, expect, it, vi } from "vitest"
import {
  ApiClientProvider,
  createApiClient,
  createDeviceStatusStores,
  DeviceStatusProvider,
  PRINTER_PHASE,
  printerBecameReady,
  printerShowedDialog,
} from "@/features/shared"
import { createFakeNetwork } from "@/test/fakes"
import { SAMPLE_TICKET_ORDER } from "../constants/sample-ticket"
import { PRINTER_SETUP_COPY } from "../constants/setup-copy"
import { kioskShortcutTarget, printerChoiceShortcutTarget } from "../helpers/kiosk-shortcut"
import { PrintingProvider } from "../providers/printing-provider"
import { PrinterSetupSection } from "../sections/printer-setup-section"
import { PRINTER_ADAPTER, type PrinterAdapter } from "../types/printer-config"
import { createServiceHarness } from "./support/service-harness"
import { createKioskHarness } from "./support/transport-harnesses"

const COPY = PRINTER_SETUP_COPY
const APP_ORIGIN = "https://mise.example.workers.dev"
const HTTP_SERVICE_UNAVAILABLE = 503

interface SetupOptions {
  defaultAdapter: PrinterAdapter
  webUsbAvailable?: boolean
}

// The profile cannot load here, so the preview prints with the seeded texts.
function setup({ defaultAdapter, webUsbAvailable = true }: SetupOptions) {
  const printer = createKioskHarness()
  const { service } = createServiceHarness({
    transport: printer.transport,
    defaultAdapter,
    webUsbAvailable,
  })
  const stores = createDeviceStatusStores()
  const copyText = vi.fn(async () => undefined)
  const api = createApiClient({
    onSessionExpired: vi.fn(),
    fetch: async () => new Response(null, { status: HTTP_SERVICE_UNAVAILABLE }),
  })
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  render(
    <QueryClientProvider client={queryClient}>
      <ApiClientProvider value={api}>
        <DeviceStatusProvider stores={stores} network={createFakeNetwork(true)}>
          <PrintingProvider value={service}>
            <PrinterSetupSection appOrigin={APP_ORIGIN} copyText={copyText} />
            <Toaster />
          </PrintingProvider>
        </DeviceStatusProvider>
      </ApiClientProvider>
    </QueryClientProvider>,
  )
  return { printer, stores, copyText, user: userEvent.setup() }
}

afterEach(() => {
  toast.dismiss()
})

describe("Ajustes → Impresora", () => {
  it("prints the sample ticket on Windows and shows the kiosk steps", async () => {
    const { printer, user } = setup({ defaultAdapter: PRINTER_ADAPTER.kioskBrowserPrint })

    expect(await screen.findByText(COPY.kiosk.title)).toBeInTheDocument()
    expect(
      screen.getByText(COPY.steps[PRINTER_ADAPTER.kioskBrowserPrint].title),
    ).toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: COPY.test }))

    expect(await screen.findByText(COPY.testPrinted)).toBeInTheDocument()
    expect(printer.printedJobs()[0]).toContain(SAMPLE_TICKET_ORDER.folio)
  })

  it("points to the silent-printing shortcut after the print dialog showed", async () => {
    const { stores } = setup({ defaultAdapter: PRINTER_ADAPTER.kioskBrowserPrint })

    await screen.findByText(COPY.kiosk.title)
    act(() => stores.printer.getState().statusChanged(printerShowedDialog()))

    const hint = await screen.findByText(COPY.kiosk.hint[PRINTER_PHASE.printDialogShown])
    expect(hint).toBeVisible()
    // Two shortcuts sit below, so "el acceso directo de abajo" would not say which one.
    expect(hint.textContent).toContain(COPY.shortcuts.kiosk_printing.label.toLowerCase())
  })

  it("tells how to change the printer while Windows prints without a dialog", async () => {
    const { stores } = setup({ defaultAdapter: PRINTER_ADAPTER.kioskBrowserPrint })

    await screen.findByText(COPY.kiosk.title)
    act(() => stores.printer.getState().statusChanged(printerBecameReady()))

    // A page cannot list Windows printers, so the hint names the shortcut that shows the dialog.
    const hint = await screen.findByText(COPY.kiosk.hint[PRINTER_PHASE.ready])
    expect(hint.textContent?.toLowerCase()).toContain(
      COPY.shortcuts.printer_choice.label.toLowerCase(),
    )
  })

  it("copies the silent-printing shortcut for this origin", async () => {
    const { copyText, user } = setup({ defaultAdapter: PRINTER_ADAPTER.kioskBrowserPrint })

    await user.click(
      await screen.findByRole("button", { name: COPY.shortcuts.kiosk_printing.copy }),
    )

    expect(copyText).toHaveBeenCalledWith(kioskShortcutTarget(APP_ORIGIN))
    expect(await screen.findByText(COPY.shortcutCopied)).toBeInTheDocument()
  })

  it("copies the Elegir impresora shortcut for this origin", async () => {
    const { copyText, user } = setup({ defaultAdapter: PRINTER_ADAPTER.kioskBrowserPrint })

    await user.click(
      await screen.findByRole("button", { name: COPY.shortcuts.printer_choice.copy }),
    )

    expect(copyText).toHaveBeenCalledWith(printerChoiceShortcutTarget(APP_ORIGIN))
    expect(await screen.findByText(COPY.shortcutCopied)).toBeInTheDocument()
  })

  it("shows both shortcuts as text when the clipboard fails", async () => {
    const { copyText, user } = setup({ defaultAdapter: PRINTER_ADAPTER.kioskBrowserPrint })
    copyText.mockRejectedValue(new Error("clipboard denied"))

    await user.click(
      await screen.findByRole("button", { name: COPY.shortcuts.kiosk_printing.copy }),
    )

    expect(screen.getByText(kioskShortcutTarget(APP_ORIGIN))).toBeInTheDocument()
    expect(screen.getByText(printerChoiceShortcutTarget(APP_ORIGIN))).toBeInTheDocument()
  })

  it("asks an unpaired Android tablet to connect before the test print", async () => {
    setup({ defaultAdapter: PRINTER_ADAPTER.webUsb })

    expect(await screen.findByRole("button", { name: COPY.connect })).toBeEnabled()
    expect(screen.getByRole("button", { name: COPY.test })).toBeDisabled()
    expect(screen.queryByRole("button", { name: COPY.shortcuts.printer_choice.copy })).toBeNull()
    expect(screen.getByText(COPY.usb.hint[PRINTER_PHASE.unavailable])).toBeInTheDocument()
    expect(screen.getByTitle(COPY.preview.frameTitle.kitchen)).toBeInTheDocument()
  })

  it("offers «Cambiar impresora» once the tablet has a printer", async () => {
    const { stores } = setup({ defaultAdapter: PRINTER_ADAPTER.webUsb })

    await screen.findByRole("button", { name: COPY.connect })
    act(() => stores.printer.getState().statusChanged(printerBecameReady()))

    expect(await screen.findByRole("button", { name: COPY.change })).toBeEnabled()
    expect(screen.getByRole("button", { name: COPY.test })).toBeEnabled()
    expect(screen.queryByRole("button", { name: COPY.connect })).toBeNull()
  })

  it("explains, without crashing, a browser that has no WebUSB", async () => {
    setup({ defaultAdapter: PRINTER_ADAPTER.webUsb, webUsbAvailable: false })

    expect(await screen.findByText(COPY.usb.unsupportedTitle)).toBeInTheDocument()
    expect(screen.getByRole("button", { name: COPY.connect })).toBeDisabled()
  })
})
