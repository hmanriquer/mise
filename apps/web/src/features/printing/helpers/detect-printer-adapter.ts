import { PRINTER_ADAPTER, type PrinterAdapter } from "../types/printer-config"

// The parts of `navigator` the choice needs; userAgentData is Chromium-only.
export interface PlatformHints {
  userAgent: string
  userAgentData?: { platform: string }
}

const ANDROID_PLATFORM = "Android"
const ANDROID_USER_AGENT = /\bAndroid\b/i

function isAndroid(hints: PlatformHints): boolean {
  if (hints.userAgentData !== undefined) {
    return hints.userAgentData.platform === ANDROID_PLATFORM
  }
  return ANDROID_USER_AGENT.test(hints.userAgent)
}

// The tablet prints over WebUSB; anything else (the Windows PC) through the kiosk browser.
export function detectPrinterAdapter(hints: PlatformHints): PrinterAdapter {
  return isAndroid(hints) ? PRINTER_ADAPTER.webUsb : PRINTER_ADAPTER.kioskBrowserPrint
}
