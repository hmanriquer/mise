import {
  CHANNEL,
  createUuidV7,
  EXPENSE_CATEGORY,
  expenseCreatedEventSchema,
  orderCreatedEventSchema,
  PAYMENT_METHOD,
  SYNC_EVENT_TYPE,
  SYNC_RESULT,
  sealSyncEvent,
  toBusinessDate,
} from "@workspace/contracts"
import { describe, expect, it } from "vitest"
import { COREANA_QUESO } from "../../shared/__tests__/support/sync-events"
import { startSyncSession, syncResults } from "../../shared/__tests__/support/sync-session"

// Events built the way the web client builds them: through the shared sealSyncEvent.
describe("POST /api/v1/sync with client-sealed events", () => {
  it("accepts an order and an expense sealed by the client helper", async () => {
    const { client, deviceId } = await startSyncSession()
    const soldAt = Date.now()
    const order = await sealSyncEvent(orderCreatedEventSchema, {
      type: SYNC_EVENT_TYPE.orderCreated,
      id: createUuidV7(soldAt),
      deviceId,
      folioSeq: 1,
      businessDate: toBusinessDate(soldAt),
      channel: CHANNEL.counter,
      paymentMethod: PAYMENT_METHOD.cardTerminal,
      items: [
        {
          variantId: COREANA_QUESO.variantId,
          productName: COREANA_QUESO.productName,
          variantLabel: COREANA_QUESO.variantLabel,
          quantity: 1,
          unitPriceCents: COREANA_QUESO.counterPriceCents,
          lineTotalCents: COREANA_QUESO.counterPriceCents,
          unitCostCents: null,
          note: null,
        },
      ],
      totalCents: COREANA_QUESO.counterPriceCents,
      estimatedCostCents: null,
      cashReceivedCents: null,
      changeCents: null,
      externalRef: null,
      customerName: null,
      note: null,
      soldAt,
    })
    const expense = await sealSyncEvent(expenseCreatedEventSchema, {
      type: SYNC_EVENT_TYPE.expenseCreated,
      id: createUuidV7(soldAt),
      deviceId,
      category: EXPENSE_CATEGORY.supplies,
      amountCents: 25000,
      description: "Salchichas",
      supplier: null,
      spentAt: soldAt,
      businessDate: toBusinessDate(soldAt),
    })

    const results = await syncResults(client, [order, expense])

    expect(results).toEqual([
      { id: order.id, result: SYNC_RESULT.accepted },
      { id: expense.id, result: SYNC_RESULT.accepted },
    ])
  })
})
