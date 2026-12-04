import { type OrderCreatedEvent, SYNC_EVENT_TYPE } from "@workspace/contracts"
import { describe, expect, it } from "vitest"
import { TICKET_CHARS_PER_LINE, TICKET_LARGE_CHARS_PER_LINE } from "../constants/ticket-layout"
import { buildCustomerTicket } from "../helpers/build-customer-ticket"
import { buildKitchenTicket } from "../helpers/build-kitchen-ticket"
import { selectOrderTickets, toTicketOrder } from "../helpers/select-order-tickets"
import {
  TICKET_BLOCK_KIND,
  TICKET_KIND,
  TICKET_TEXT_SIZE,
  type TicketDocument,
} from "../types/ticket-document"
import {
  buildCashCounterOrder,
  buildDidiOrder,
  buildItem,
  buildProfile,
} from "./support/ticket-fixtures"

const kinds = (docs: TicketDocument[]) => docs.map((doc) => doc.kind)

describe("selectOrderTickets", () => {
  it("prints the kitchen ticket first, then the customer ticket, for a counter sale", () => {
    expect(kinds(selectOrderTickets(buildCashCounterOrder(), buildProfile()))).toEqual([
      TICKET_KIND.kitchen,
      TICKET_KIND.customer,
    ])
  })

  it("skips the customer ticket when the owner turned it off", () => {
    const profile = buildProfile({ printCustomerTicket: false })

    expect(kinds(selectOrderTickets(buildCashCounterOrder(), profile))).toEqual([
      TICKET_KIND.kitchen,
    ])
  })

  it("prints only the kitchen ticket for DiDi Food, always", () => {
    const profile = buildProfile({ printCustomerTicket: true })

    expect(kinds(selectOrderTickets(buildDidiOrder(), profile))).toEqual([TICKET_KIND.kitchen])
  })
})

describe("toTicketOrder", () => {
  it("adds the device folio to the OrderCreated snapshot", () => {
    const { folio: _folio, ...snapshot } = buildCashCounterOrder()
    const event: OrderCreatedEvent = {
      ...snapshot,
      id: "0190f1a2-7b3c-7d4e-8f5a-6b7c8d9e0f1a",
      deviceId: "device-a",
      payloadHash: "0".repeat(64),
      type: SYNC_EVENT_TYPE.orderCreated,
      folioSeq: 42,
      businessDate: "2026-11-20",
      estimatedCostCents: null,
    }

    expect(toTicketOrder(event, "A")).toMatchObject({ folio: "A-042", soldAt: snapshot.soldAt })
  })
})

describe("line width", () => {
  const LONG_NAME = "Banderilla extragrande de la casa con doble queso gratinado y tocino"
  const LONG_TEXT = "Supercalifragilisticoespialidoso ".repeat(4)

  function longOrder() {
    return buildCashCounterOrder({
      folio: "Z-123456",
      items: [buildItem({ productName: LONG_NAME, variantLabel: LONG_NAME, note: LONG_TEXT })],
      customerName: LONG_TEXT,
      note: LONG_TEXT,
    })
  }

  it("never exceeds the characters per line of each size (long names wrap)", () => {
    const profile = buildProfile({
      name: LONG_NAME,
      ticketHeader: LONG_TEXT,
      ticketFooter: LONG_TEXT,
    })
    const docs = [
      buildCustomerTicket(longOrder(), profile, { reprint: true }),
      buildKitchenTicket(longOrder(), { reprint: true }),
      buildKitchenTicket(buildDidiOrder({ externalRef: LONG_TEXT.slice(0, 80) })),
    ]

    for (const block of docs.flatMap((doc) => doc.blocks)) {
      if (block.kind !== TICKET_BLOCK_KIND.text) {
        continue
      }
      const limit =
        block.size === TICKET_TEXT_SIZE.large ? TICKET_LARGE_CHARS_PER_LINE : TICKET_CHARS_PER_LINE
      expect(block.text.length, block.text).toBeLessThanOrEqual(limit)
    }
  })

  it("keeps every word of a long product name", () => {
    const doc = buildKitchenTicket(longOrder())
    const printed = doc.blocks
      .flatMap((block) => (block.kind === TICKET_BLOCK_KIND.text ? [block.text.trim()] : []))
      .join(" ")

    expect(printed).toContain(LONG_NAME)
  })
})
