import { describe, expect, it } from "vitest"
import { PRINTER_PHASE } from "@/features/shared"
import { KIOSK_DIALOG_MIN_ELAPSED_MS } from "../constants/kiosk"
import { buildKitchenTicket } from "../helpers/build-kitchen-ticket"
import { createBrowserPrintFrameFactory } from "../helpers/create-browser-print-frame"
import { createKioskBrowserPrintTransport } from "../helpers/kiosk-browser-print-transport"
import { createFakePrintFrames } from "./support/fake-print-frames"
import { buildCashCounterOrder } from "./support/ticket-fixtures"
import { createFakeClock } from "./support/transport-harnesses"

const KIOSK_PRINT_MS = 40
const ticket = () => buildKitchenTicket(buildCashCounterOrder())

function setup() {
  const clock = createFakeClock()
  const frames = createFakePrintFrames({ advanceClock: clock.advance })
  const transport = createKioskBrowserPrintTransport({
    createPrintFrame: frames.createPrintFrame,
    clock,
  })
  return { frames, transport }
}

describe("KioskBrowserPrintTransport", () => {
  it("prints the ticket as a standalone 58 mm page and removes its frame", async () => {
    const { frames, transport } = setup()

    await transport.print(ticket())

    expect(frames.printedHtml[0]).toContain("size: 58mm auto")
    expect(frames.openFrames()).toBe(0)
  })

  it("flags the print dialog when print() waited for a person", async () => {
    const { frames, transport } = setup()
    frames.blockPrintFor(KIOSK_DIALOG_MIN_ELAPSED_MS)

    await transport.print(ticket())

    expect(await transport.status()).toEqual({ phase: PRINTER_PHASE.printDialogShown })
  })

  it("is ready again once a job prints silently", async () => {
    const { frames, transport } = setup()
    frames.blockPrintFor(KIOSK_DIALOG_MIN_ELAPSED_MS)
    await transport.print(ticket())

    frames.blockPrintFor(KIOSK_PRINT_MS)
    await transport.print(ticket())

    expect(await transport.status()).toEqual({ phase: PRINTER_PHASE.ready })
  })
})

describe("createBrowserPrintFrameFactory", () => {
  it("loads the ticket into a hidden frame and removes it", async () => {
    const createPrintFrame = createBrowserPrintFrameFactory(document)

    const frame = await createPrintFrame("<p>A-042</p>")
    const element = document.querySelector("iframe")

    expect(element?.getAttribute("aria-hidden")).toBe("true")
    expect(element?.srcdoc).toBe("<p>A-042</p>")
    frame.remove()
    expect(document.querySelector("iframe")).toBeNull()
  })
})
