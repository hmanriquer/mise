import { describe, expect, it } from "vitest"
import { CHANNEL } from "../enums/channel"
import { EXPENSE_CATEGORY } from "../enums/expense-category"
import { PAYMENT_METHOD } from "../enums/payment-method"
import { createUuidV7 } from "../ids/uuid-v7"
import { computePayloadHash } from "../sync/payload-hash"
import { sealSyncEvent, type UnsealedEvent } from "../sync/seal-sync-event"
import { SYNC_EVENT_TYPE } from "../sync/sync-enums"
import {
  type ExpenseCreatedEvent,
  expenseCreatedEventSchema,
  type OrderCreatedEvent,
  orderCreatedEventSchema,
  syncEventSchema,
} from "../sync/sync-event-schemas"

const SOLD_AT = Date.parse("2026-11-21T03:50:00.000Z")

function unsealedOrder(): UnsealedEvent<OrderCreatedEvent> {
  return {
    type: SYNC_EVENT_TYPE.orderCreated,
    id: createUuidV7(SOLD_AT),
    deviceId: "device-1",
    folioSeq: 1,
    businessDate: "2026-11-20",
    channel: CHANNEL.counter,
    paymentMethod: PAYMENT_METHOD.cardTerminal,
    items: [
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
    totalCents: 4500,
    estimatedCostCents: null,
    cashReceivedCents: null,
    changeCents: null,
    externalRef: null,
    customerName: null,
    note: null,
    soldAt: SOLD_AT,
  }
}

function unsealedExpense(): UnsealedEvent<ExpenseCreatedEvent> {
  return {
    type: SYNC_EVENT_TYPE.expenseCreated,
    id: createUuidV7(SOLD_AT),
    deviceId: "device-1",
    category: EXPENSE_CATEGORY.supplies,
    amountCents: 25000,
    description: "Salchichas",
    supplier: null,
    spentAt: SOLD_AT,
    businessDate: "2026-11-20",
  }
}

describe("sealSyncEvent", () => {
  it("hashes exactly what the server parses and hashes", async () => {
    const order = unsealedOrder()
    const sealed = await sealSyncEvent(orderCreatedEventSchema, order)
    const parsedByServer = syncEventSchema.parse(JSON.parse(JSON.stringify(sealed)))

    expect(await computePayloadHash(parsedByServer)).toBe(sealed.payloadHash)
    expect(sealed).toEqual({ ...order, payloadHash: sealed.payloadHash })
  })

  it("drops fields the schema does not know before hashing", async () => {
    const order = unsealedOrder()
    const withExtra = { ...order, cartId: "local-only" }

    const sealed = await sealSyncEvent(orderCreatedEventSchema, withExtra)

    expect(sealed).not.toHaveProperty("cartId")
    expect(sealed.payloadHash).toBe(
      (await sealSyncEvent(orderCreatedEventSchema, order)).payloadHash,
    )
  })

  it("refuses an event that leaves a nullable field out", async () => {
    const { supplier: _omitted, ...withoutSupplier } = unsealedExpense()

    await expect(
      sealSyncEvent(
        expenseCreatedEventSchema,
        withoutSupplier as UnsealedEvent<ExpenseCreatedEvent>,
      ),
    ).rejects.toThrow()
  })
})
