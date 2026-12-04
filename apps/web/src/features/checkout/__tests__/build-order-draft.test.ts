import {
  CHANNEL,
  findOrderViolation,
  orderCreatedEventSchema,
  PAYMENT_METHOD,
  SYNC_EVENT_TYPE,
  toCents,
} from "@workspace/contracts"
import { describe, expect, it } from "vitest"
import { buildOrderDraft } from "../helpers/build-order-draft"
import type { CheckoutDetails } from "../types/checkout-sale"
import {
  BANDERILLA_LINE,
  buildMockCart,
  PAPAS_LINE,
  SOLD_AT,
  SOLD_ON,
} from "./support/checkout-fixtures"

const NO_DETAILS: CheckoutDetails = { externalRef: "", customerName: "", note: "" }
const CASH_100 = { method: PAYMENT_METHOD.cash, receivedCents: toCents(100) } as const

// What the outbox adds before the server sees it, so the server's own rules can check the draft.
function asSyncedEvent(draft: ReturnType<typeof buildOrderDraft>) {
  return orderCreatedEventSchema.parse({
    ...draft,
    type: SYNC_EVENT_TYPE.orderCreated,
    id: "0193a8f0-5c00-7000-8000-000000000001",
    deviceId: "device-a",
    payloadHash: "0".repeat(64),
    folioSeq: 42,
    businessDate: SOLD_ON,
  })
}

describe("buildOrderDraft", () => {
  it("snapshots the lines, totals, known cost, cash received and change", () => {
    const draft = buildOrderDraft(
      { cart: buildMockCart(), payment: CASH_100, details: NO_DETAILS },
      SOLD_AT,
    )

    expect(draft).toEqual({
      channel: CHANNEL.counter,
      paymentMethod: PAYMENT_METHOD.cash,
      items: [
        expect.objectContaining({ variantId: BANDERILLA_LINE.variantId, note: null }),
        expect.objectContaining({ variantId: PAPAS_LINE.variantId, unitCostCents: null }),
      ],
      totalCents: toCents(85),
      // Only the banderilla's cost is known.
      estimatedCostCents: toCents(18),
      cashReceivedCents: toCents(100),
      changeCents: toCents(15),
      externalRef: null,
      customerName: null,
      note: null,
      soldAt: SOLD_AT,
    })
    expect(findOrderViolation(asSyncedEvent(draft))).toBeNull()
  })

  it("records neither received nor change for the owner's own terminal", () => {
    const draft = buildOrderDraft(
      {
        cart: buildMockCart(),
        payment: { method: PAYMENT_METHOD.cardTerminal },
        details: { externalRef: "ignored", customerName: "  Ana ", note: " sin salsa " },
      },
      SOLD_AT,
    )

    expect(draft).toMatchObject({
      paymentMethod: PAYMENT_METHOD.cardTerminal,
      cashReceivedCents: null,
      changeCents: null,
      externalRef: null,
      customerName: "Ana",
      note: "sin salsa",
    })
    expect(findOrderViolation(asSyncedEvent(draft))).toBeNull()
  })

  it("keeps the Folio DiDi on a DiDi Food order and accepts it empty", () => {
    const sale = {
      cart: buildMockCart(CHANNEL.didiFood),
      payment: { method: PAYMENT_METHOD.didiFood },
    } as const
    const withFolio = buildOrderDraft(
      { ...sale, details: { ...NO_DETAILS, externalRef: " 45821 " } },
      SOLD_AT,
    )
    const withoutFolio = buildOrderDraft({ ...sale, details: NO_DETAILS }, SOLD_AT)

    expect(withFolio).toMatchObject({ channel: CHANNEL.didiFood, externalRef: "45821" })
    expect(withoutFolio.externalRef).toBeNull()
    expect(findOrderViolation(asSyncedEvent(withFolio))).toBeNull()
    expect(findOrderViolation(asSyncedEvent(withoutFolio))).toBeNull()
  })
})
