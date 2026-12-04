import { CHANNEL, type OrderItemSnapshot, PAYMENT_METHOD } from "@workspace/contracts"
import { DEFAULT_TICKET_PROFILE } from "../../constants/ticket-profile"
import { TICKET_BLOCK_KIND, type TicketDocument } from "../../types/ticket-document"
import type { TicketOrder } from "../../types/ticket-order"
import type { TicketProfile } from "../../types/ticket-profile"

// Friday 2026-11-20 21:14 in Mexico City (UTC-6).
export const SOLD_AT = Date.UTC(2026, 10, 21, 3, 14)

export function buildItem(overrides: Partial<OrderItemSnapshot> = {}): OrderItemSnapshot {
  return {
    variantId: "banderilla-coreana-queso",
    productName: "Banderilla",
    variantLabel: "Coreana · Queso",
    quantity: 2,
    unitPriceCents: 5500,
    lineTotalCents: 11000,
    unitCostCents: null,
    note: "Sin salsa",
    ...overrides,
  }
}

const PAPAS = buildItem({
  variantId: "papas-a-la-francesa",
  productName: "Papas a la francesa",
  variantLabel: "Papas a la francesa",
  quantity: 1,
  unitPriceCents: 4500,
  lineTotalCents: 4500,
  note: null,
})

export function buildCashCounterOrder(overrides: Partial<TicketOrder> = {}): TicketOrder {
  return {
    folio: "A-042",
    channel: CHANNEL.counter,
    paymentMethod: PAYMENT_METHOD.cash,
    items: [buildItem(), PAPAS],
    totalCents: 15500,
    cashReceivedCents: 20000,
    changeCents: 4500,
    externalRef: null,
    customerName: "Ana",
    note: null,
    soldAt: SOLD_AT,
    ...overrides,
  }
}

export function buildDidiOrder(overrides: Partial<TicketOrder> = {}): TicketOrder {
  return {
    folio: "B-007",
    channel: CHANNEL.didiFood,
    paymentMethod: PAYMENT_METHOD.didiFood,
    items: [
      buildItem({ variantLabel: "Flamin' Hot · Combinada", quantity: 1, lineTotalCents: 5500 }),
      buildItem({
        variantId: "cafe-ole",
        productName: "Café Olé",
        variantLabel: "Café Olé",
        quantity: 1,
        unitPriceCents: 3800,
        lineTotalCents: 3800,
        note: null,
      }),
    ],
    totalCents: 9300,
    cashReceivedCents: null,
    changeCents: null,
    externalRef: "DD-48213",
    customerName: "Ñoño Pérez",
    note: "Entregar con cubiertos",
    soldAt: SOLD_AT,
    ...overrides,
  }
}

export function buildProfile(overrides: Partial<TicketProfile> = {}): TicketProfile {
  return { ...DEFAULT_TICKET_PROFILE, ...overrides }
}

export function ticketLines(doc: TicketDocument): string[] {
  return doc.blocks.flatMap((block) => (block.kind === TICKET_BLOCK_KIND.text ? [block.text] : []))
}
