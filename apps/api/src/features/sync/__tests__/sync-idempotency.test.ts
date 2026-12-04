import { AUDIT_ACTION, SYNC_EVENT_TYPE, SYNC_RESULT } from "@workspace/contracts"
import { describe, expect, it } from "vitest"
import { auditRows } from "../../shared/__tests__/support/audit-rows"
import {
  expenseEvent,
  orderEvent,
  reseal,
  voidEvent,
} from "../../shared/__tests__/support/sync-events"
import {
  rowCounts,
  startSyncSession,
  storedOrder,
  syncResults,
} from "../../shared/__tests__/support/sync-session"

describe("POST /api/v1/sync idempotency", () => {
  it("accepts a batch once and answers duplicate for the same batch again, adding no rows", async () => {
    const { client, deviceId } = await startSyncSession()
    const order = await orderEvent({ deviceId, folioSeq: 1 })
    const events = [
      order,
      await orderEvent({ deviceId, folioSeq: 2 }),
      await voidEvent({ deviceId, orderId: order.id }),
      await expenseEvent({ deviceId }),
    ]

    const first = await syncResults(client, events)
    const countsAfterFirst = await rowCounts()
    const second = await syncResults(client, events)

    expect(first.map((result) => result.result)).toEqual(Array(4).fill(SYNC_RESULT.accepted))
    expect(second).toEqual(events.map(({ id }) => ({ id, result: SYNC_RESULT.duplicate })))
    expect(await rowCounts()).toEqual(countsAfterFirst)
    expect(countsAfterFirst).toMatchObject({ order: 2, order_item: 4, order_void: 1, expense: 1 })
  })

  it("answers conflict for a known order id with a different payload, and audits it", async () => {
    const { client, deviceId } = await startSyncSession()
    const original = await orderEvent({ deviceId, folioSeq: 1 })
    await syncResults(client, [original])
    const changed = await reseal({ ...original, customerName: "Ana" })

    const [result] = await syncResults(client, [changed])

    expect(result).toEqual({ id: original.id, result: SYNC_RESULT.conflict })
    expect((await storedOrder(original.id))?.folio).toBe("A-001")
    expect(await auditRows(AUDIT_ACTION.syncConflict)).toEqual([
      {
        entityId: original.id,
        details: { eventType: SYNC_EVENT_TYPE.orderCreated, deviceId },
      },
    ])
  })

  it.each([
    ["void", "reason", "Otro motivo"],
    ["expense", "description", "Otra descripción"],
  ])("answers conflict for a known %s id with a different payload", async (kind, field, value) => {
    const { client, deviceId } = await startSyncSession()
    const order = await orderEvent({ deviceId, folioSeq: 1 })
    const original =
      kind === "void"
        ? await voidEvent({ deviceId, orderId: order.id })
        : await expenseEvent({ deviceId })
    await syncResults(client, [order, original])

    const [result] = await syncResults(client, [await reseal({ ...original, [field]: value })])

    expect(result).toEqual({ id: original.id, result: SYNC_RESULT.conflict })
    expect(await auditRows(AUDIT_ACTION.syncConflict)).toHaveLength(1)
  })

  it("treats the same id twice in one batch as a retry or a conflict", async () => {
    const { client, deviceId } = await startSyncSession()
    const order = await orderEvent({ deviceId, folioSeq: 1 })
    const changed = await reseal({ ...order, note: "Sin cebolla" })

    const results = await syncResults(client, [order, order, changed])

    expect(results.map((result) => result.result)).toEqual([
      SYNC_RESULT.accepted,
      SYNC_RESULT.duplicate,
      SYNC_RESULT.conflict,
    ])
    expect((await rowCounts()).order).toBe(1)
  })
})
