import {
  PRINTER_PHASE,
  printerBecameReady,
  printerBecameUnavailable,
  printerNeedsReconnect,
} from "@/features/shared"
import { PRINTING_COPY } from "../constants/copy"
import { USB_REQUEST_ALL_DEVICES, USB_TRANSFER_OK } from "../constants/usb"
import type { PrinterTransport } from "../types/printer-transport"
import type { TicketDocument } from "../types/ticket-document"
import type { EncodeTicket } from "../types/ticket-encoder"
import { isChooserCancelled } from "./is-chooser-cancelled"
import { createPrinterStatusCell } from "./printer-status-cell"
import { sendToUsbPrinter } from "./send-to-usb-printer"

export type UsbAccess = Pick<USB, "getDevices" | "requestDevice" | "addEventListener">

export interface WebUsbDependencies {
  usb: UsbAccess
  encode: EncodeTicket
}

// Android tablet: raw ESC/POS bytes to the printer's bulk OUT endpoint. Pairing is once per
// origin; after that the device comes back through getDevices() and `connect` events.
export function createWebUsbTransport({ usb, encode }: WebUsbDependencies): PrinterTransport {
  const status = createPrinterStatusCell(printerBecameUnavailable())
  let device: USBDevice | null = null

  function adopt(next: USBDevice) {
    device = next
    status.set(printerBecameReady())
  }

  function lose() {
    device = null
    status.set(printerNeedsReconnect())
  }

  async function pairedDevice(): Promise<USBDevice | null> {
    if (device === null) {
      const [granted] = await usb.getDevices()
      device = granted ?? null
    }
    return device
  }

  // A pairing from an earlier visit restores "ready" without the chooser. After a failure only
  // a successful job or a replug clears "reconnect", since a stalled printer stays listed.
  async function currentStatus() {
    const neverResolved = status.current().phase === PRINTER_PHASE.unavailable
    if (neverResolved && (await pairedDevice()) !== null) {
      status.set(printerBecameReady())
    }
    return status.current()
  }

  // Chrome fires these only for devices this origin was granted, so a `connect` is our printer.
  usb.addEventListener("connect", (event) => adopt(event.device))
  usb.addEventListener("disconnect", (event) => {
    if (event.device === device) {
      lose()
    }
  })

  // Chrome keeps every printer this origin was ever granted, and a reload takes the first
  // one getDevices() lists. Revoking the others makes the owner's latest pick the one that
  // comes back. A failed revoke must not undo the pick, so its errors are dropped.
  // `async` turns a missing forget() (Chrome before 101) into a rejection allSettled drops.
  async function forgetAllBut(chosen: USBDevice) {
    const granted = await usb.getDevices().catch((): USBDevice[] => [])
    const others = granted.filter((device) => device !== chosen)
    await Promise.allSettled(others.map(async (other) => other.forget()))
  }

  // Also «Cambiar impresora»: the chooser picks the printer this device uses from now on.
  async function connect() {
    try {
      const chosen = await usb.requestDevice(USB_REQUEST_ALL_DEVICES)
      adopt(chosen)
      await forgetAllBut(chosen)
    } catch (error) {
      if (!isChooserCancelled(error)) {
        lose()
      }
    }
    return status.current()
  }

  async function print(doc: TicketDocument) {
    const target = await pairedDevice()
    if (target === null) {
      throw new Error(PRINTING_COPY.errors.noPrinterPaired)
    }
    try {
      const result = await sendToUsbPrinter(target, await encode(doc))
      if (result.status !== USB_TRANSFER_OK) {
        throw new Error(PRINTING_COPY.errors.transferFailed)
      }
      status.set(printerBecameReady())
    } catch (error) {
      // A replugged printer is a new USBDevice, so the next job looks it up again.
      lose()
      throw error
    }
  }

  return {
    connect,
    status: currentStatus,
    print,
    onStatusChange: status.subscribe,
  }
}
