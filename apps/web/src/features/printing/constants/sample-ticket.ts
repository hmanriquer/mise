import { CHANNEL, PAYMENT_METHOD } from "@workspace/contracts"
import type { TicketOrder } from "../types/ticket-order"

// Friday 2026-11-20 21:14 in Mexico City, the sale the v2 mocks print.
const SAMPLE_SOLD_AT = Date.UTC(2026, 10, 21, 3, 14)

// The order the Ajustes preview renders and "Imprimir prueba" prints: a banderilla with its
// variant and a simple product, paid in cash, so every part of both tickets shows up.
export const SAMPLE_TICKET_ORDER: TicketOrder = {
  folio: "A-042",
  channel: CHANNEL.counter,
  paymentMethod: PAYMENT_METHOD.cash,
  items: [
    {
      variantId: "banderilla-sencilla-queso",
      productName: "Banderilla",
      variantLabel: "Sencilla · Queso",
      quantity: 1,
      unitPriceCents: 4000,
      lineTotalCents: 4000,
      unitCostCents: null,
      note: null,
    },
    {
      variantId: "papas-a-la-francesa",
      productName: "Papas a la francesa",
      variantLabel: "Papas a la francesa",
      quantity: 1,
      unitPriceCents: 4500,
      lineTotalCents: 4500,
      unitCostCents: null,
      note: null,
    },
  ],
  totalCents: 8500,
  cashReceivedCents: 10000,
  changeCents: 1500,
  externalRef: null,
  customerName: "Mariana",
  note: "Una sin chile",
  soldAt: SAMPLE_SOLD_AT,
}
