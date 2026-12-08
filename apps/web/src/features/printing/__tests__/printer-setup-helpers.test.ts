import { describe, expect, it } from "vitest"
import { PRINTING_COPY } from "../constants/copy"
import { SAMPLE_TICKET_ORDER } from "../constants/sample-ticket"
import { kioskShortcutTarget, printerChoiceShortcutTarget } from "../helpers/kiosk-shortcut"
import { sampleTicketHtml } from "../helpers/sample-ticket"
import { PRINTER_ADAPTER } from "../types/printer-config"
import { TICKET_KIND } from "../types/ticket-document"
import { createServiceHarness } from "./support/service-harness"
import { buildProfile } from "./support/ticket-fixtures"
import { createKioskHarness } from "./support/transport-harnesses"

describe("kioskShortcutTarget", () => {
  it("opens Mise at this origin in its own Chrome profile with silent printing", () => {
    expect(kioskShortcutTarget("https://mise.example.workers.dev")).toBe(
      'chrome.exe --user-data-dir="C:\\Mise\\chrome" --kiosk-printing --app=https://mise.example.workers.dev/',
    )
  })
})

describe("printerChoiceShortcutTarget", () => {
  it("opens the same profile and origin without silent printing so Chrome shows its printer dialog", () => {
    expect(printerChoiceShortcutTarget("https://mise.example.workers.dev")).toBe(
      'chrome.exe --user-data-dir="C:\\Mise\\chrome" --app=https://mise.example.workers.dev/',
    )
  })
})

describe("sampleTicketHtml", () => {
  it("prints the customer ticket with the profile's texts", () => {
    const html = sampleTicketHtml(
      TICKET_KIND.customer,
      buildProfile({ ticketFooter: "Gracias por tu compra" }),
    )

    expect(html).toContain("Gracias por tu compra")
    expect(html).toContain(SAMPLE_TICKET_ORDER.folio)
    expect(html).toContain("Reina de Espadas")
  })

  it("prints the kitchen ticket without the business texts", () => {
    const html = sampleTicketHtml(
      TICKET_KIND.kitchen,
      buildProfile({ ticketFooter: "Gracias por tu compra" }),
    )

    expect(html).toContain(PRINTING_COPY.kitchen.title)
    expect(html).not.toContain("Gracias por tu compra")
  })
})

describe("printing service setup helpers", () => {
  it("prints the sample customer ticket as the test print", async () => {
    const printer = createKioskHarness()
    const { service } = createServiceHarness({ transport: printer.transport })

    await service.printTestTicket()

    expect(printer.printedJobs()).toHaveLength(1)
    expect(printer.printedJobs()[0]).toContain(SAMPLE_TICKET_ORDER.folio)
  })

  it("reports the detected adapter and whether WebUSB exists", () => {
    const printer = createKioskHarness()
    const { service } = createServiceHarness({
      transport: printer.transport,
      defaultAdapter: PRINTER_ADAPTER.webUsb,
      webUsbAvailable: false,
    })

    expect(service.detectedAdapter()).toBe(PRINTER_ADAPTER.webUsb)
    expect(service.webUsbAvailable()).toBe(false)
  })
})
