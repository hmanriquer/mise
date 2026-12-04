import { describe, expect, it } from "vitest"
import { PRINTER_PHASE } from "@/features/shared"
import { PRINTING_COPY } from "../constants/copy"
import { KIOSK_DIALOG_MIN_ELAPSED_MS } from "../constants/kiosk"
import { createWebUsbTransport } from "../helpers/web-usb-transport"
import { PRINT_OUTCOME } from "../types/print-outcome"
import { createFakeUsb, createFakeUsbPrinter } from "./support/fake-usb"
import { createServiceHarness } from "./support/service-harness"
import { buildCashCounterOrder, buildDidiOrder, buildProfile } from "./support/ticket-fixtures"
import { createKioskHarness, encodeAsText } from "./support/transport-harnesses"

const KITCHEN = PRINTING_COPY.kitchen.title
const CUSTOMER = PRINTING_COPY.ticket.notFiscal

function setup(options: Partial<Parameters<typeof createServiceHarness>[0]> = {}) {
  const printer = createKioskHarness()
  return { printer, ...createServiceHarness({ transport: printer.transport, ...options }) }
}

function printedKinds(jobs: string[]) {
  return jobs.map((job) => (job.includes(KITCHEN) ? KITCHEN : CUSTOMER))
}

describe("printOrderTickets", () => {
  it("prints the kitchen ticket, then the customer ticket, for a counter sale", async () => {
    const { printer, service, reportStatus } = setup()

    expect(await service.printOrderTickets(buildCashCounterOrder())).toBe(PRINT_OUTCOME.printed)

    expect(printedKinds(printer.printedJobs())).toEqual([KITCHEN, CUSTOMER])
    expect(reportStatus).toHaveBeenLastCalledWith({ phase: PRINTER_PHASE.ready })
  })

  it("prints only the kitchen ticket when the customer ticket is turned off", async () => {
    const { printer, service } = setup({
      loadProfile: async () => buildProfile({ printCustomerTicket: false }),
    })

    await service.printOrderTickets(buildCashCounterOrder())

    expect(printedKinds(printer.printedJobs())).toEqual([KITCHEN])
  })

  it("prints only the kitchen ticket for a DiDi Food order", async () => {
    const { printer, service } = setup()

    await service.printOrderTickets(buildDidiOrder())

    expect(printedKinds(printer.printedJobs())).toEqual([KITCHEN])
  })

  it("prints with the seeded profile when the profile cannot be loaded", async () => {
    const { printer, service } = setup({ loadProfile: () => Promise.reject(new Error("offline")) })

    await service.printOrderTickets(buildCashCounterOrder())

    expect(printer.printedJobs()[1]).toContain("Reina de Espadas")
  })

  it("never rejects: a failure reports the printer and offers a retry", async () => {
    const { printer, service, notifier, reportStatus } = setup()
    printer.breakPrinter()

    expect(await service.printOrderTickets(buildCashCounterOrder())).toBe(PRINT_OUTCOME.failed)

    expect(notifier.printFailed).toHaveBeenCalledWith("A-042", expect.any(Function))
    expect(reportStatus).toHaveBeenLastCalledWith({ phase: PRINTER_PHASE.needsReconnect })
  })

  it("retries only the tickets that did not print, once the printer is back", async () => {
    const { fakeUsb, first, service, notifier } = setupWebUsb()
    first.unplugAfter(1)
    await service.printOrderTickets(buildCashCounterOrder())
    const [, retry] = notifier.printFailed.mock.calls[0] ?? []

    const replugged = createFakeUsbPrinter()
    fakeUsb.plugIn(replugged.device)
    retry?.()

    await expect.poll(() => replugged.jobs.length).toBe(1)
    expect(printedKinds(first.jobs.map(decode))).toEqual([KITCHEN])
    expect(printedKinds(replugged.jobs.map(decode))).toEqual([CUSTOMER])
  })

  it("tells the owner once when the print dialog appears", async () => {
    const { printer, service, notifier, reportStatus } = setup()
    printer.blockPrintFor(KIOSK_DIALOG_MIN_ELAPSED_MS)

    await service.printOrderTickets(buildCashCounterOrder())
    await service.printOrderTickets(buildCashCounterOrder())

    expect(notifier.printDialogShown).toHaveBeenCalledTimes(1)
    expect(reportStatus).toHaveBeenLastCalledWith({ phase: PRINTER_PHASE.printDialogShown })
  })
})

describe("printer status", () => {
  it("mirrors a restored pairing and later plug events until stopped", async () => {
    const { fakeUsb, first, service, reportStatus } = setupWebUsb()

    const stop = await service.start()
    expect(reportStatus).toHaveBeenLastCalledWith({ phase: PRINTER_PHASE.ready })
    fakeUsb.unplug(first.device)
    expect(reportStatus).toHaveBeenLastCalledWith({ phase: PRINTER_PHASE.needsReconnect })

    stop()
    fakeUsb.plugIn(createFakeUsbPrinter().device)
    expect(reportStatus).toHaveBeenLastCalledWith({ phase: PRINTER_PHASE.needsReconnect })
  })
})

function setupWebUsb() {
  const fakeUsb = createFakeUsb()
  const first = createFakeUsbPrinter()
  fakeUsb.grantEarlier(first.device)
  const transport = createWebUsbTransport({ usb: fakeUsb.usb, encode: encodeAsText })
  return { fakeUsb, first, ...createServiceHarness({ transport }) }
}

function decode(job: Uint8Array): string {
  return new TextDecoder().decode(job)
}
