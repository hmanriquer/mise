import { describe, expect, it } from "vitest"
import { CHANNEL } from "../enums/channel"
import { EXPENSE_CATEGORY } from "../enums/expense-category"
import { PAYMENT_METHOD } from "../enums/payment-method"
import { findExpenseViolation, findOrderViolation } from "../sync/order-rules"
import { SYNC_EVENT_TYPE, SYNC_REJECTION_REASON } from "../sync/sync-enums"
import type { ExpenseCreatedEvent, OrderCreatedEvent } from "../sync/sync-event-schemas"

// 2026-11-20 15:14 in Mexico City.
const SOLD_AT_MS = Date.parse("2026-11-20T21:14:00.000Z")
const BUSINESS_DATE = "2026-11-20"

// Two Coreana · Queso at $55 (cost $20) and one Refresco at $30 (cost unknown): $140 total.
function buildOrder(overrides: Partial<OrderCreatedEvent> = {}): OrderCreatedEvent {
  return {
    type: SYNC_EVENT_TYPE.orderCreated,
    id: "019aa313-5d40-7000-8000-000000000001",
    deviceId: "device-a",
    folioSeq: 1,
    businessDate: BUSINESS_DATE,
    channel: CHANNEL.counter,
    paymentMethod: PAYMENT_METHOD.cash,
    items: [
      {
        variantId: "banderilla-coreana-queso",
        productName: "Banderilla",
        variantLabel: "Coreana · Queso",
        quantity: 2,
        unitPriceCents: 5500,
        lineTotalCents: 11000,
        unitCostCents: 2000,
        note: null,
      },
      {
        variantId: "refresco",
        productName: "Refresco",
        variantLabel: "Refresco",
        quantity: 1,
        unitPriceCents: 3000,
        lineTotalCents: 3000,
        unitCostCents: null,
        note: null,
      },
    ],
    totalCents: 14000,
    estimatedCostCents: 4000,
    cashReceivedCents: 20000,
    changeCents: 6000,
    externalRef: null,
    customerName: null,
    note: null,
    soldAt: SOLD_AT_MS,
    payloadHash: "0".repeat(64),
    ...overrides,
  }
}

const DIDI_ORDER = {
  channel: CHANNEL.didiFood,
  paymentMethod: PAYMENT_METHOD.didiFood,
  cashReceivedCents: null,
  changeCents: null,
}

describe("findOrderViolation", () => {
  it("accepts a consistent counter cash sale", () => {
    expect(findOrderViolation(buildOrder())).toBeNull()
  })

  it("accepts a DiDi Food record with or without its DiDi folio", () => {
    expect(findOrderViolation(buildOrder(DIDI_ORDER))).toBeNull()
    expect(findOrderViolation(buildOrder({ ...DIDI_ORDER, externalRef: "DD-981" }))).toBeNull()
  })

  it.each([
    [CHANNEL.counter, PAYMENT_METHOD.didiFood],
    [CHANNEL.didiFood, PAYMENT_METHOD.cash],
  ])("rejects %s paid with %s", (channel, paymentMethod) => {
    expect(findOrderViolation(buildOrder({ channel, paymentMethod }))).toBe(
      SYNC_REJECTION_REASON.invalidPaymentForChannel,
    )
  })

  it("rejects a DiDi folio on a counter sale", () => {
    expect(findOrderViolation(buildOrder({ externalRef: "DD-981" }))).toBe(
      SYNC_REJECTION_REASON.invalidExternalRef,
    )
  })

  it.each([
    ["a line total", { items: buildOrder().items.map((item) => ({ ...item, lineTotalCents: 1 })) }],
    ["the order total", { totalCents: 13900 }],
    ["the estimated cost", { estimatedCostCents: 4400 }],
  ])("rejects a tampered %s", (_field, overrides: Partial<OrderCreatedEvent>) => {
    expect(findOrderViolation(buildOrder(overrides))).toBe(SYNC_REJECTION_REASON.invalidTotals)
  })

  it("expects a null estimated cost when no line has a known cost", () => {
    const items = buildOrder().items.map((item) => ({ ...item, unitCostCents: null }))

    expect(findOrderViolation(buildOrder({ items, estimatedCostCents: null }))).toBeNull()
    expect(findOrderViolation(buildOrder({ items, estimatedCostCents: 0 }))).toBe(
      SYNC_REJECTION_REASON.invalidTotals,
    )
  })

  it.each([
    ["too little cash", { cashReceivedCents: 10000, changeCents: 0 }],
    ["wrong change", { changeCents: 5000 }],
    ["no cash received", { cashReceivedCents: null, changeCents: null }],
    ["cash fields on a card sale", { paymentMethod: PAYMENT_METHOD.cardTerminal }],
  ])("rejects %s", (_case, overrides: Partial<OrderCreatedEvent>) => {
    expect(findOrderViolation(buildOrder(overrides))).toBe(SYNC_REJECTION_REASON.invalidCash)
  })

  it("rejects a business date that is not the Mexico City date of the sale", () => {
    expect(findOrderViolation(buildOrder({ businessDate: "2026-11-21" }))).toBe(
      SYNC_REJECTION_REASON.invalidBusinessDate,
    )
  })
})

describe("findExpenseViolation", () => {
  const expense: ExpenseCreatedEvent = {
    type: SYNC_EVENT_TYPE.expenseCreated,
    id: "019aa313-5d40-7000-8000-000000000002",
    deviceId: "device-a",
    category: EXPENSE_CATEGORY.supplies,
    amountCents: 25000,
    description: "Salchichas",
    supplier: null,
    spentAt: SOLD_AT_MS,
    businessDate: BUSINESS_DATE,
    payloadHash: "0".repeat(64),
  }

  it("accepts an expense dated on its Mexico City day", () => {
    expect(findExpenseViolation(expense)).toBeNull()
  })

  it("rejects a business date that is not the Mexico City date of spentAt", () => {
    expect(findExpenseViolation({ ...expense, businessDate: "2026-11-19" })).toBe(
      SYNC_REJECTION_REASON.invalidBusinessDate,
    )
  })
})
