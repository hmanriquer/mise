import { describe, expect, it, vi } from "vitest"
import { PRINTER_PHASE } from "@/features/shared"
import { PRINTING_COPY } from "../../constants/copy"
import { buildCustomerTicket } from "../../helpers/build-customer-ticket"
import { buildKitchenTicket } from "../../helpers/build-kitchen-ticket"
import type { PrinterTransport } from "../../types/printer-transport"
import { buildCashCounterOrder, buildProfile } from "./ticket-fixtures"

export interface TransportHarness {
  transport: PrinterTransport
  // The text of every job that reached the printer, in order.
  printedJobs(): string[]
  // The printer stops taking jobs (unplugged, driver gone).
  breakPrinter(): void
  // The printer takes jobs again (plugged back in).
  fixPrinter(): void
}

const kitchenTicket = () => buildKitchenTicket(buildCashCounterOrder())
const customerTicket = () => buildCustomerTicket(buildCashCounterOrder(), buildProfile())

// Liskov: every PrinterTransport must pass this suite against its fakes.
export function describePrinterTransportContract(
  name: string,
  createHarness: () => TransportHarness,
) {
  describe(`${name} (PrinterTransport contract)`, () => {
    it("is ready once connected", async () => {
      const { transport } = createHarness()

      expect(await transport.connect()).toEqual({ phase: PRINTER_PHASE.ready })
      expect(await transport.status()).toEqual({ phase: PRINTER_PHASE.ready })
    })

    it("prints one job per ticket, in order", async () => {
      const harness = createHarness()
      await harness.transport.connect()

      await harness.transport.print(kitchenTicket())
      await harness.transport.print(customerTicket())

      const jobs = harness.printedJobs()
      expect(jobs).toHaveLength(2)
      expect(jobs[0]).toContain(PRINTING_COPY.kitchen.title)
      expect(jobs[1]).toContain(PRINTING_COPY.ticket.total)
    })

    it("rejects and asks to reconnect when the printer fails", async () => {
      const harness = createHarness()
      await harness.transport.connect()
      harness.breakPrinter()

      await expect(harness.transport.print(kitchenTicket())).rejects.toThrow()
      expect(await harness.transport.status()).toEqual({ phase: PRINTER_PHASE.needsReconnect })
      expect(harness.printedJobs()).toEqual([])
    })

    it("prints again once the printer is back", async () => {
      const harness = createHarness()
      await harness.transport.connect()
      harness.breakPrinter()
      await expect(harness.transport.print(kitchenTicket())).rejects.toThrow()

      harness.fixPrinter()
      await harness.transport.print(kitchenTicket())

      expect(harness.printedJobs()).toHaveLength(1)
      expect(await harness.transport.status()).toEqual({ phase: PRINTER_PHASE.ready })
    })

    it("tells listeners about changes until they unsubscribe", async () => {
      const harness = createHarness()
      await harness.transport.connect()
      const listener = vi.fn()
      const unsubscribe = harness.transport.onStatusChange(listener)

      harness.breakPrinter()
      await expect(harness.transport.print(kitchenTicket())).rejects.toThrow()
      unsubscribe()
      harness.fixPrinter()
      await harness.transport.print(kitchenTicket())

      expect(listener).toHaveBeenCalledTimes(1)
      expect(listener).toHaveBeenCalledWith({ phase: PRINTER_PHASE.needsReconnect })
    })
  })
}
