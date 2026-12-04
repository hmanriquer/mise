import { createKioskBrowserPrintTransport } from "../../helpers/kiosk-browser-print-transport"
import { createWebUsbTransport } from "../../helpers/web-usb-transport"
import type { TicketDocument } from "../../types/ticket-document"
import { createFakePrintFrames } from "./fake-print-frames"
import { createFakeUsb, createFakeUsbPrinter } from "./fake-usb"
import type { TransportHarness } from "./printer-transport-contract"
import { ticketLines } from "./ticket-fixtures"

export function createFakeClock(startMs = 0) {
  let nowMs = startMs
  return {
    now: () => nowMs,
    advance: (elapsedMs: number) => {
      nowMs += elapsedMs
    },
  }
}

// Stands in for the ESC/POS encoder: plain text keeps the jobs readable in assertions.
export async function encodeAsText(doc: TicketDocument): Promise<Uint8Array> {
  return new TextEncoder().encode(ticketLines(doc).join("\n"))
}

type KioskHarness = TransportHarness & { blockPrintFor: (elapsedMs: number) => void }

export function createKioskHarness(): KioskHarness {
  const clock = createFakeClock()
  const frames = createFakePrintFrames({ advanceClock: clock.advance })
  return {
    transport: createKioskBrowserPrintTransport({
      createPrintFrame: frames.createPrintFrame,
      clock,
    }),
    printedJobs: () => [...frames.printedHtml],
    breakPrinter: frames.breakFrames,
    fixPrinter: frames.fixFrames,
    // print() blocking this long means the browser showed its dialog.
    blockPrintFor: frames.blockPrintFor,
  }
}

export function createWebUsbHarness(): TransportHarness {
  const fakeUsb = createFakeUsb()
  const printers = [createFakeUsbPrinter()]
  const current = () => printers[printers.length - 1]
  fakeUsb.offerInChooser(current().device)
  return {
    transport: createWebUsbTransport({ usb: fakeUsb.usb, encode: encodeAsText }),
    printedJobs: () =>
      printers.flatMap((printer) => printer.jobs.map((job) => new TextDecoder().decode(job))),
    breakPrinter: () => current().unplug(),
    // Replugging hands the page a new USBDevice through a `connect` event.
    fixPrinter: () => {
      printers.push(createFakeUsbPrinter())
      fakeUsb.plugIn(current().device)
    },
  }
}
