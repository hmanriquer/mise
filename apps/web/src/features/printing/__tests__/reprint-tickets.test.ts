import { describe, expect, it } from "vitest"
import { PRINTING_COPY } from "../constants/copy"
import { DEFAULT_TICKET_PROFILE } from "../constants/ticket-profile"
import { PRINT_OUTCOME } from "../types/print-outcome"
import { createServiceHarness } from "./support/service-harness"
import { buildCashCounterOrder, buildProfile } from "./support/ticket-fixtures"
import { createKioskHarness } from "./support/transport-harnesses"

const REPRINT = { reprint: true } as const

function setup(options: Partial<Parameters<typeof createServiceHarness>[0]> = {}) {
  const printer = createKioskHarness()
  return { printer, ...createServiceHarness({ transport: printer.transport, ...options }) }
}

// Pedidos (#13) reprints one ticket at a time; neither creates an order.
describe("reprinting one ticket", () => {
  it("prints only the kitchen ticket, marked as a reprint", async () => {
    const { printer, service } = setup()

    expect(await service.printKitchenTicket(buildCashCounterOrder(), REPRINT)).toBe(
      PRINT_OUTCOME.printed,
    )

    const [job, ...others] = printer.printedJobs()
    expect(others).toEqual([])
    expect(job).toContain(PRINTING_COPY.kitchen.title)
    expect(job).toContain(PRINTING_COPY.ticket.reprint)
  })

  it("prints the customer ticket on request even when it is off after a sale", async () => {
    const { printer, service } = setup({
      loadProfile: async () => buildProfile({ printCustomerTicket: false }),
    })

    await service.printCustomerTicket(buildCashCounterOrder(), REPRINT)

    const [job, ...others] = printer.printedJobs()
    expect(others).toEqual([])
    expect(job).not.toContain(PRINTING_COPY.kitchen.title)
    expect(job).toContain(DEFAULT_TICKET_PROFILE.tagline)
    expect(job).toContain(PRINTING_COPY.ticket.reprint)
  })

  it("never rejects: a failed reprint offers a retry", async () => {
    const { printer, service, notifier } = setup()
    printer.breakPrinter()

    expect(await service.printKitchenTicket(buildCashCounterOrder(), REPRINT)).toBe(
      PRINT_OUTCOME.failed,
    )
    expect(notifier.printFailed).toHaveBeenCalledWith("A-042", expect.any(Function))
  })
})
