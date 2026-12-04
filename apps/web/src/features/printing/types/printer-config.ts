import type { EnumValue } from "@workspace/contracts"
import { z } from "zod"

export const PRINTER_ADAPTER = {
  // Windows PC: vendor driver + Chrome/Edge started with --kiosk-printing.
  kioskBrowserPrint: "kiosk_browser_print",
  // Android tablet: raw ESC/POS over WebUSB.
  webUsb: "web_usb",
} as const

export type PrinterAdapter = EnumValue<typeof PRINTER_ADAPTER>

// What this device stored about its printer. No row means "use the platform default".
export const printerConfigSchema = z.object({
  adapter: z.enum(PRINTER_ADAPTER),
})

export type PrinterConfig = z.infer<typeof printerConfigSchema>

// Per-device storage for the printer choice (Dexie `printerConfig` in production).
// Implementations parse what they read with `printerConfigSchema`.
export interface PrinterConfigStore {
  load(): Promise<PrinterConfig | null>
  save(config: PrinterConfig): Promise<void>
}
