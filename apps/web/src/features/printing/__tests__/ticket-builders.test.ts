import { CHANNEL, PAYMENT_METHOD } from "@workspace/contracts"
import { describe, expect, it } from "vitest"
import { PRINTING_COPY } from "../constants/copy"
import { buildCustomerTicket } from "../helpers/build-customer-ticket"
import { buildKitchenTicket } from "../helpers/build-kitchen-ticket"
import {
  TICKET_BLOCK_KIND,
  TICKET_KIND,
  TICKET_TEXT_SIZE,
  type TicketDocument,
} from "../types/ticket-document"
import {
  buildCashCounterOrder,
  buildDidiOrder,
  buildProfile,
  ticketLines,
} from "./support/ticket-fixtures"

const COPY = PRINTING_COPY.ticket
const MONEY_SIGN = "$"

function linesWith(lines: string[], fragment: string): string[] {
  return lines.filter((line) => line.includes(fragment))
}

describe("buildCustomerTicket", () => {
  it("prints the business, the sale, the lines, the payment and the fiscal notice", () => {
    const doc = buildCustomerTicket(buildCashCounterOrder(), buildProfile())
    const lines = ticketLines(doc)

    expect(doc.kind).toBe(TICKET_KIND.customer)
    expect(lines).toContain("Reina de Espadas")
    expect(lines).toContain("Sabor digno de la realeza")
    expect(lines).toContain(COPY.labeled(COPY.folio, "A-042"))
    expect(lines).toContain(COPY.labeled(COPY.date, "20/11/2026 21:14"))
    expect(lines).toContain(COPY.labeled(COPY.channel, PRINTING_COPY.channel.counter))
    expect(lines).toContain(COPY.labeled(COPY.customer, "Ana"))
    expect(lines).toContain(`2 x Banderilla${" ".repeat(11)}$110.00`)
    expect(lines).toContain("  Coreana · Queso")
    expect(lines).toContain(`TOTAL${" ".repeat(20)}$155.00`)
    expect(lines).toContain(COPY.labeled(COPY.payment, PRINTING_COPY.payment.cash))
    expect(linesWith(lines, COPY.cashReceived)).toEqual([`Recibido${" ".repeat(17)}$200.00`])
    expect(linesWith(lines, COPY.change)).toEqual([`Cambio${" ".repeat(20)}$45.00`])
    expect(lines.join(" ")).toContain(COPY.notFiscal)
  })

  it("prints a single-variant product once, without repeating its name as the variant", () => {
    const lines = ticketLines(buildCustomerTicket(buildCashCounterOrder(), buildProfile()))

    expect(linesWith(lines, "Papas a la francesa")).toHaveLength(1)
  })

  it("has no received or change lines for a card terminal payment", () => {
    const order = buildCashCounterOrder({
      paymentMethod: PAYMENT_METHOD.cardTerminal,
      cashReceivedCents: null,
      changeCents: null,
    })
    const lines = ticketLines(buildCustomerTicket(order, buildProfile()))

    expect(lines).toContain(COPY.labeled(COPY.payment, PRINTING_COPY.payment.card_terminal))
    expect(linesWith(lines, COPY.cashReceived)).toEqual([])
    expect(linesWith(lines, COPY.change)).toEqual([])
  })

  it("prints the profile's own header and footer", () => {
    const profile = buildProfile({ ticketHeader: "Calle Reforma 12", ticketFooter: "¡Gracias!" })
    const lines = ticketLines(buildCustomerTicket(buildCashCounterOrder(), profile))

    expect(lines).toContain("Calle Reforma 12")
    expect(lines).toContain("¡Gracias!")
  })
})

describe("buildKitchenTicket", () => {
  it("leads with a large folio and the channel, and never shows prices", () => {
    const doc = buildKitchenTicket(buildCashCounterOrder())
    const lines = ticketLines(doc)
    const folio = doc.blocks.find(
      (block) => block.kind === TICKET_BLOCK_KIND.text && block.text === "A-042",
    )

    expect(doc.kind).toBe(TICKET_KIND.kitchen)
    expect(lines[0]).toBe(PRINTING_COPY.kitchen.title)
    expect(folio).toMatchObject({ size: TICKET_TEXT_SIZE.large, emphasis: true })
    expect(lines).toContain(PRINTING_COPY.kitchenChannel.counter)
    expect(lines).toContain(COPY.labeled(COPY.time, "21:14"))
    expect(lines.some((line) => line.includes(MONEY_SIGN))).toBe(false)
  })

  it("prints items large with their variant and notes", () => {
    const doc = buildKitchenTicket(buildCashCounterOrder())
    const item = doc.blocks.find(
      (block) => block.kind === TICKET_BLOCK_KIND.text && block.text === "2 x Banderilla",
    )

    expect(item).toMatchObject({ size: TICKET_TEXT_SIZE.large, emphasis: true })
    expect(ticketLines(doc)).toEqual(
      expect.arrayContaining([
        "  Coreana ·",
        "  Queso",
        `  ${COPY.labeled(COPY.note, "Sin salsa")}`,
      ]),
    )
  })

  it("marks DiDi Food with its folio, the customer and the order note", () => {
    const lines = ticketLines(buildKitchenTicket(buildDidiOrder()))

    expect(lines).toContain(PRINTING_COPY.kitchenChannel[CHANNEL.didiFood])
    expect(lines).toContain(COPY.labeled(PRINTING_COPY.kitchen.didiFolio, "DD-48213"))
    expect(lines).toContain(COPY.labeled(COPY.customer, "Ñoño Pérez"))
    expect(lines).toContain(COPY.labeled(COPY.note, "Entregar con cubiertos"))
  })

  it("leaves out the DiDi folio when the owner did not capture it", () => {
    const lines = ticketLines(buildKitchenTicket(buildDidiOrder({ externalRef: null })))

    expect(linesWith(lines, PRINTING_COPY.kitchen.didiFolio)).toEqual([])
  })
})

describe("reprint", () => {
  it("heads both tickets with REIMPRESIÓN only when asked", () => {
    const order = buildCashCounterOrder()
    const reprint = { reprint: true }

    expect(ticketLines(buildKitchenTicket(order, reprint))[0]).toBe(COPY.reprint)
    expect(ticketLines(buildCustomerTicket(order, buildProfile(), reprint))[0]).toBe(COPY.reprint)
    expect(ticketLines(buildKitchenTicket(order))).not.toContain(COPY.reprint)
  })
})

describe("logo", () => {
  it("heads the customer ticket with the logo, after REIMPRESIÓN on a reprint", () => {
    const order = buildCashCounterOrder()
    const kinds = (doc: TicketDocument) => doc.blocks.map((block) => block.kind)

    expect(kinds(buildCustomerTicket(order, buildProfile()))[0]).toBe(TICKET_BLOCK_KIND.logo)
    const reprint = kinds(buildCustomerTicket(order, buildProfile(), { reprint: true }))
    expect(reprint.indexOf(TICKET_BLOCK_KIND.logo)).toBe(1)
  })

  it("keeps the kitchen ticket free of it", () => {
    const blocks = buildKitchenTicket(buildDidiOrder()).blocks

    expect(blocks.map((block) => block.kind)).not.toContain(TICKET_BLOCK_KIND.logo)
  })
})

describe("tear feed", () => {
  it("ends every ticket with blank lines to clear the tear bar", () => {
    const docs = [
      buildKitchenTicket(buildCashCounterOrder()),
      buildCustomerTicket(buildCashCounterOrder(), buildProfile()),
    ]

    for (const doc of docs) {
      expect(doc.blocks.at(-1)?.kind).toBe(TICKET_BLOCK_KIND.feed)
    }
  })
})
