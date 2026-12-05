import { describe, expect, it, vi } from "vitest"
import { PRINTER_PHASE } from "@/features/shared"
import { PRINTING_COPY } from "../constants/copy"
import { buildKitchenTicket } from "../helpers/build-kitchen-ticket"
import { createWebUsbTransport } from "../helpers/web-usb-transport"
import { createFakeUsb, createFakeUsbPrinter } from "./support/fake-usb"
import { buildCashCounterOrder } from "./support/ticket-fixtures"
import { encodeAsText } from "./support/transport-harnesses"

const BULK_OUT_ENDPOINT = 3
const ticket = () => buildKitchenTicket(buildCashCounterOrder())

function setup() {
  const fakeUsb = createFakeUsb()
  const transport = createWebUsbTransport({ usb: fakeUsb.usb, encode: encodeAsText })
  return { fakeUsb, transport }
}

describe("WebUsbTransport", () => {
  it("restores a printer paired on an earlier visit without showing the chooser", async () => {
    const { fakeUsb, transport } = setup()
    const printer = createFakeUsbPrinter()
    fakeUsb.grantEarlier(printer.device)

    expect(await transport.status()).toEqual({ phase: PRINTER_PHASE.ready })
    await transport.print(ticket())

    expect(fakeUsb.requestDevice).not.toHaveBeenCalled()
    expect(printer.jobs).toHaveLength(1)
  })

  it("stays without a printer when the owner closes the chooser", async () => {
    const { transport } = setup()

    expect(await transport.connect()).toEqual({ phase: PRINTER_PHASE.unavailable })
  })

  it("refuses to print before pairing", async () => {
    const { transport } = setup()

    await expect(transport.print(ticket())).rejects.toThrow(PRINTING_COPY.errors.noPrinterPaired)
    expect(await transport.status()).toEqual({ phase: PRINTER_PHASE.unavailable })
  })

  it("sends the encoded ticket to the bulk OUT endpoint", async () => {
    const { fakeUsb, transport } = setup()
    const printer = createFakeUsbPrinter()
    fakeUsb.offerInChooser(printer.device)
    await transport.connect()

    await transport.print(ticket())

    expect(printer.device.transferOut).toHaveBeenCalledWith(
      BULK_OUT_ENDPOINT,
      await encodeAsText(ticket()),
    )
  })

  it("asks to reconnect on unplug and is ready again when the printer comes back", async () => {
    const { fakeUsb, transport } = setup()
    const first = createFakeUsbPrinter()
    const replugged = createFakeUsbPrinter()
    fakeUsb.offerInChooser(first.device)
    await transport.connect()
    const listener = vi.fn()
    transport.onStatusChange(listener)

    fakeUsb.unplug(first.device)
    fakeUsb.plugIn(replugged.device)
    await transport.print(ticket())

    expect(listener.mock.calls).toEqual([
      [{ phase: PRINTER_PHASE.needsReconnect }],
      [{ phase: PRINTER_PHASE.ready }],
    ])
    expect(replugged.jobs).toHaveLength(1)
  })

  it("asks to reconnect when a transfer fails, until a job gets through", async () => {
    const { fakeUsb, transport } = setup()
    const printer = createFakeUsbPrinter()
    fakeUsb.offerInChooser(printer.device)
    await transport.connect()
    printer.unplug()

    await expect(transport.print(ticket())).rejects.toThrow()

    expect(await transport.status()).toEqual({ phase: PRINTER_PHASE.needsReconnect })
  })
})
