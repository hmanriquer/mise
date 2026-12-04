import {
  CHANNEL,
  PAYMENT_METHOD,
  SYNC_REJECTION_REASON,
  SYNC_RESULT,
  type SyncRejectionReason,
} from "@workspace/contracts"
import { describe, expect, it } from "vitest"
import type { OwnerClient } from "../../shared/__tests__/support/owner-client"
import { orderEvent, reseal, voidEvent } from "../../shared/__tests__/support/sync-events"
import {
  rowCounts,
  startSyncSession,
  syncResults,
} from "../../shared/__tests__/support/sync-session"

const UNKNOWN_DEVICE_ID = "6f1c2a8e-3b1d-4c5e-9f00-1a2b3c4d5e6f"

async function expectRejectedAndNothingWritten(
  client: OwnerClient,
  event: { id: string; [field: string]: unknown },
  reason: SyncRejectionReason,
) {
  const [result] = await syncResults(client, [event])
  expect(result).toEqual({ id: event.id, result: SYNC_RESULT.rejected, reason })
  expect(await rowCounts()).toMatchObject({ order: 0, order_item: 0, order_void: 0, expense: 0 })
}

describe("POST /api/v1/sync validation", () => {
  it("rejects tampered totals even with a recomputed hash", async () => {
    const { client, deviceId } = await startSyncSession()
    const order = await orderEvent({ deviceId, folioSeq: 1 })

    const tampered = await reseal({ ...order, totalCents: 100, changeCents: 19900 })

    await expectRejectedAndNothingWritten(client, tampered, SYNC_REJECTION_REASON.invalidTotals)
  })

  it("rejects an event whose payload no longer matches its hash", async () => {
    const { client, deviceId } = await startSyncSession()
    const order = await orderEvent({ deviceId, folioSeq: 1 })

    await expectRejectedAndNothingWritten(
      client,
      { ...order, totalCents: 100 },
      SYNC_REJECTION_REASON.hashMismatch,
    )
  })

  it("rejects a counter sale paid with DiDi Food", async () => {
    const { client, deviceId } = await startSyncSession()
    const order = await orderEvent(
      { deviceId, folioSeq: 1 },
      { paymentMethod: PAYMENT_METHOD.didiFood, cashReceivedCents: null, changeCents: null },
    )

    await expectRejectedAndNothingWritten(
      client,
      order,
      SYNC_REJECTION_REASON.invalidPaymentForChannel,
    )
  })

  it.each([
    ["too little cash", { cashReceivedCents: 10000, changeCents: 0 }],
    ["a card sale with change", { paymentMethod: PAYMENT_METHOD.cardTerminal }],
  ])("rejects %s as invalid_cash", async (_case, overrides) => {
    const { client, deviceId } = await startSyncSession()
    const order = await orderEvent({ deviceId, folioSeq: 1 }, overrides)

    await expectRejectedAndNothingWritten(client, order, SYNC_REJECTION_REASON.invalidCash)
  })

  it("rejects a DiDi folio on a counter sale", async () => {
    const { client, deviceId } = await startSyncSession()
    const order = await orderEvent({ deviceId, folioSeq: 1 }, { externalRef: "1" })

    await expectRejectedAndNothingWritten(client, order, SYNC_REJECTION_REASON.invalidExternalRef)
  })

  it("rejects a business date that is not the sale's Mexico City date", async () => {
    const { client, deviceId } = await startSyncSession()
    const order = await orderEvent({ deviceId, folioSeq: 1 }, { businessDate: "2020-01-01" })

    await expectRejectedAndNothingWritten(client, order, SYNC_REJECTION_REASON.invalidBusinessDate)
  })

  it("rejects events from a device that was never registered", async () => {
    const { client } = await startSyncSession()
    const order = await orderEvent({ deviceId: UNKNOWN_DEVICE_ID, folioSeq: 1 })

    await expectRejectedAndNothingWritten(client, order, SYNC_REJECTION_REASON.unknownDevice)
  })

  it("rejects a sale of a variant the catalog does not have", async () => {
    const { client, deviceId } = await startSyncSession()
    const order = await orderEvent({ deviceId, folioSeq: 1 })
    const ghost = await reseal({
      ...order,
      items: order.items.map((item, index) =>
        index === 0 ? { ...item, variantId: "banderilla-fantasma" } : item,
      ),
    })

    await expectRejectedAndNothingWritten(client, ghost, SYNC_REJECTION_REASON.unknownVariant)
  })

  it("rejects an event that does not match the schema", async () => {
    const { client, deviceId } = await startSyncSession()
    const order = await orderEvent({ deviceId, folioSeq: 1 })

    await expectRejectedAndNothingWritten(
      client,
      { ...order, items: [] },
      SYNC_REJECTION_REASON.invalidEvent,
    )
  })

  it("rejects a second order on a folio the device already used", async () => {
    const { client, deviceId } = await startSyncSession()
    await syncResults(client, [await orderEvent({ deviceId, folioSeq: 7 })])
    const reused = await orderEvent({ deviceId, folioSeq: 7 })

    const [result] = await syncResults(client, [reused])

    expect(result?.reason).toBe(SYNC_REJECTION_REASON.folioTaken)
    expect((await rowCounts()).order).toBe(1)
  })

  it("keeps the valid events of a batch when one is rejected", async () => {
    const { client, deviceId } = await startSyncSession()
    const good = await orderEvent({ deviceId, folioSeq: 1 })
    const bad = await orderEvent({ deviceId, folioSeq: 2 }, { channel: CHANNEL.didiFood })
    const orphanVoid = await voidEvent({ deviceId, orderId: bad.id })

    const results = await syncResults(client, [good, bad, orphanVoid])

    expect(results.map((result) => result.result)).toEqual([
      SYNC_RESULT.accepted,
      SYNC_RESULT.rejected,
      SYNC_RESULT.rejected,
    ])
    expect(await rowCounts()).toMatchObject({ order: 1, order_item: 2, order_void: 0 })
  })
})
