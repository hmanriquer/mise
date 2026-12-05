import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { Toaster } from "@workspace/ui/components/sonner"
import { toast } from "sonner"
import { afterEach, describe, expect, it } from "vitest"
import { PRINTING_COPY } from "../constants/copy"
import { createToastPrintNotifier } from "../helpers/create-toast-print-notifier"
import { createServiceHarness } from "./support/service-harness"
import { buildCashCounterOrder } from "./support/ticket-fixtures"
import { createKioskHarness } from "./support/transport-harnesses"

const COPY = PRINTING_COPY.toast

function setup() {
  render(<Toaster />)
  const printer = createKioskHarness()
  const { service } = createServiceHarness({
    transport: printer.transport,
    notifier: createToastPrintNotifier(),
  })
  return { printer, service }
}

describe("print failure toast", () => {
  afterEach(() => {
    toast.dismiss()
  })

  it("offers a retry that prints both tickets once the printer is plugged back in", async () => {
    const user = userEvent.setup()
    const { printer, service } = setup()
    printer.breakPrinter()

    await service.printOrderTickets(buildCashCounterOrder())
    expect(await screen.findByText(COPY.printFailed)).toBeInTheDocument()
    expect(printer.printedJobs()).toEqual([])

    printer.fixPrinter()
    await user.click(screen.getByRole("button", { name: COPY.retry }))

    await expect.poll(() => printer.printedJobs().length).toBe(2)
  })

  it("hints at kiosk printing when the browser showed its dialog", async () => {
    render(<Toaster />)

    createToastPrintNotifier().printDialogShown()

    expect(await screen.findByText(COPY.dialogShown)).toBeInTheDocument()
    expect(screen.getByText(COPY.dialogShownDetail)).toBeInTheDocument()
  })
})
