import { describe, expect, it, vi } from "vitest"
import { detectPrinterAdapter } from "../helpers/detect-printer-adapter"
import { createInMemoryPrinterConfigStore } from "../helpers/in-memory-printer-config-store"
import { createPrinterTransportSelector } from "../helpers/printer-transport-selector"
import { PRINTER_ADAPTER, type PrinterConfigStore } from "../types/printer-config"
import { createKioskHarness, createWebUsbHarness } from "./support/transport-harnesses"

const ANDROID_CHROME_UA =
  "Mozilla/5.0 (Linux; Android 14; SM-X200) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36"
const WINDOWS_EDGE_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36 Edg/131.0"

describe("detectPrinterAdapter", () => {
  it("uses userAgentData when the browser has it", () => {
    expect(detectPrinterAdapter({ userAgent: "", userAgentData: { platform: "Android" } })).toBe(
      PRINTER_ADAPTER.webUsb,
    )
    expect(
      detectPrinterAdapter({
        userAgent: ANDROID_CHROME_UA,
        userAgentData: { platform: "Windows" },
      }),
    ).toBe(PRINTER_ADAPTER.kioskBrowserPrint)
  })

  it("falls back to the user agent string", () => {
    expect(detectPrinterAdapter({ userAgent: ANDROID_CHROME_UA })).toBe(PRINTER_ADAPTER.webUsb)
    expect(detectPrinterAdapter({ userAgent: WINDOWS_EDGE_UA })).toBe(
      PRINTER_ADAPTER.kioskBrowserPrint,
    )
  })
})

function setup(configStore: PrinterConfigStore = createInMemoryPrinterConfigStore()) {
  const kiosk = createKioskHarness().transport
  const webUsb = createWebUsbHarness().transport
  const factories = {
    [PRINTER_ADAPTER.kioskBrowserPrint]: vi.fn(() => kiosk),
    [PRINTER_ADAPTER.webUsb]: vi.fn(() => webUsb),
  }
  const selector = createPrinterTransportSelector({
    configStore,
    defaultAdapter: PRINTER_ADAPTER.kioskBrowserPrint,
    factories,
  })
  return { selector, factories, kiosk, webUsb, configStore }
}

describe("createPrinterTransportSelector", () => {
  it("uses the platform default and builds only that transport, once", async () => {
    const { selector, factories, kiosk } = setup()

    expect(await selector.current()).toBe(kiosk)
    expect(await selector.current()).toBe(kiosk)
    expect(factories[PRINTER_ADAPTER.kioskBrowserPrint]).toHaveBeenCalledTimes(1)
    expect(factories[PRINTER_ADAPTER.webUsb]).not.toHaveBeenCalled()
  })

  it("prefers the override this device stored", async () => {
    const stored = createInMemoryPrinterConfigStore({ adapter: PRINTER_ADAPTER.webUsb })
    const { selector, webUsb } = setup(stored)

    expect(await selector.adapter()).toBe(PRINTER_ADAPTER.webUsb)
    expect(await selector.current()).toBe(webUsb)
  })

  it("stores a new choice and switches to it", async () => {
    const { selector, webUsb, configStore } = setup()

    expect(await selector.choose(PRINTER_ADAPTER.webUsb)).toBe(webUsb)
    expect(await configStore.load()).toEqual({ adapter: PRINTER_ADAPTER.webUsb })
    expect(await selector.current()).toBe(webUsb)
  })

  it("falls back to the default when the stored choice cannot be read", async () => {
    const broken: PrinterConfigStore = {
      load: () => Promise.reject(new Error("IndexedDB unavailable")),
      save: () => Promise.resolve(),
    }
    const { selector } = setup(broken)

    expect(await selector.adapter()).toBe(PRINTER_ADAPTER.kioskBrowserPrint)
  })
})
