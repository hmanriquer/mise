import { CHANNEL, type Channel, toCents } from "@workspace/contracts"
import type { PricedCart, PricedCartLine } from "@/features/selling"

// Friday 20 November 2026, 21:50 in Mexico City.
export const SOLD_AT = Date.parse("2026-11-21T03:50:00.000Z")
export const SOLD_ON = "2026-11-20"

export const BANDERILLA_LINE: PricedCartLine = {
  lineId: "line-1",
  variantId: "banderilla-sencilla-queso",
  productName: "Banderilla",
  variantLabel: "Sencilla · Queso",
  quantity: 1,
  unitPriceCents: toCents(40),
  lineTotalCents: toCents(40),
  unitCostCents: toCents(18),
  note: "",
}

export const PAPAS_LINE: PricedCartLine = {
  lineId: "line-2",
  variantId: "papas-a-la-francesa",
  productName: "Papas a la francesa",
  variantLabel: "Papas a la francesa",
  quantity: 1,
  unitPriceCents: toCents(45),
  lineTotalCents: toCents(45),
  unitCostCents: null,
  note: "",
}

// The locked mock's cart: Sencilla · Queso $40 and Papas a la francesa $45, $85 in total.
export function buildMockCart(channel: Channel = CHANNEL.counter): PricedCart {
  const lines = [BANDERILLA_LINE, PAPAS_LINE]
  return {
    channel,
    lines,
    unpricedLineIds: [],
    itemCount: lines.length,
    totalCents: toCents(85),
  }
}
