import { AUDIT_ACTION, SYNC_REJECTION_REASON, SYNC_RESULT } from "@workspace/contracts"
import { describe, expect, it } from "vitest"
import { auditRows } from "../../shared/__tests__/support/audit-rows"
import { orderEvent, voidEvent } from "../../shared/__tests__/support/sync-events"
import {
  rowCounts,
  startSyncSession,
  storedOrder,
  syncResults,
} from "../../shared/__tests__/support/sync-session"

describe("POST /api/v1/sync voids", () => {
  it("rejects a void before its order arrives, accepts it after, and repeats as duplicate", async () => {
    const { client, deviceId } = await startSyncSession()
    const order = await orderEvent({ deviceId, folioSeq: 1 })
    const orderVoid = await voidEvent({ deviceId, orderId: order.id })

    const [early] = await syncResults(client, [orderVoid])
    await syncResults(client, [order])
    const [onTime] = await syncResults(client, [orderVoid])
    const [repeat] = await syncResults(client, [orderVoid])

    expect(early).toEqual({
      id: orderVoid.id,
      result: SYNC_RESULT.rejected,
      reason: SYNC_REJECTION_REASON.orderNotFound,
    })
    expect(onTime).toEqual({ id: orderVoid.id, result: SYNC_RESULT.accepted })
    expect(repeat).toEqual({ id: orderVoid.id, result: SYNC_RESULT.duplicate })
    expect((await rowCounts()).order_void).toBe(1)
  })

  it("marks the order voided with the void's time and reason, and audits it", async () => {
    const { client, deviceId } = await startSyncSession()
    const order = await orderEvent({ deviceId, folioSeq: 1 })
    const orderVoid = await voidEvent({ deviceId, orderId: order.id })
    await syncResults(client, [order])

    await syncResults(client, [orderVoid])

    expect(await storedOrder(order.id)).toMatchObject({
      voided_at: orderVoid.voidedAt,
      void_reason: orderVoid.reason,
    })
    expect(await auditRows(AUDIT_ACTION.orderVoid)).toEqual([
      {
        entityId: order.id,
        details: { voidId: orderVoid.id, deviceId, reason: orderVoid.reason },
      },
    ])
  })

  it("accepts an order and its void in the same batch, order first", async () => {
    const { client, deviceId } = await startSyncSession()
    const order = await orderEvent({ deviceId, folioSeq: 1 })
    const orderVoid = await voidEvent({ deviceId, orderId: order.id })

    const results = await syncResults(client, [order, orderVoid])

    expect(results.map((result) => result.result)).toEqual([
      SYNC_RESULT.accepted,
      SYNC_RESULT.accepted,
    ])
    expect((await storedOrder(order.id))?.voided_at).toBe(orderVoid.voidedAt)
  })

  it("answers duplicate for a second void of an already voided order", async () => {
    const { client, deviceId } = await startSyncSession()
    const order = await orderEvent({ deviceId, folioSeq: 1 })
    const firstVoid = await voidEvent({ deviceId, orderId: order.id })
    const secondVoid = await voidEvent({ deviceId, orderId: order.id }, { reason: "Otro" })
    await syncResults(client, [order, firstVoid])

    const [result] = await syncResults(client, [secondVoid])

    expect(result).toEqual({ id: secondVoid.id, result: SYNC_RESULT.duplicate })
    expect((await storedOrder(order.id))?.void_reason).toBe(firstVoid.reason)
    expect(await auditRows(AUDIT_ACTION.orderVoid)).toHaveLength(1)
  })
})
