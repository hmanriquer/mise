import {
  CHANNEL,
  MAX_CLOCK_SKEW_MS,
  ORDER_FLAG,
  PAYMENT_METHOD,
  SYNC_RESULT,
} from "@workspace/contracts"
import { describe, expect, it } from "vitest"
import { COREANA_QUESO, orderEvent, reseal } from "../../shared/__tests__/support/sync-events"
import {
  registerDevice,
  startSyncSession,
  storedOrder,
  syncResults,
} from "../../shared/__tests__/support/sync-session"

const OLD_PRICE_CENTS = 5000
const ONE_MINUTE_MS = 60 * 1000

describe("POST /api/v1/sync orders", () => {
  it("stores an accepted sale with the folio built from the registered device code", async () => {
    const { client, deviceId } = await startSyncSession()
    const before = Date.now()
    const order = await orderEvent({ deviceId, folioSeq: 42 })

    const [result] = await syncResults(client, [order])

    expect(result).toEqual({ id: order.id, result: SYNC_RESULT.accepted })
    const stored = await storedOrder(order.id)
    expect(stored).toMatchObject({ folio: "A-042", flags: "[]", voided_at: null })
    expect(stored?.received_at).toBeGreaterThanOrEqual(before)
  })

  it("uses each device's own code for its folios", async () => {
    const { client, deviceId } = await startSyncSession()
    const tablet = await registerDevice(client, "Tableta")
    const fromTablet = await orderEvent({ deviceId: tablet.id, folioSeq: 1 })

    await syncResults(client, [await orderEvent({ deviceId, folioSeq: 1 }), fromTablet])

    expect((await storedOrder(fromTablet.id))?.folio).toBe("B-001")
  })

  it("accepts a sale at an old price and flags it price_drift", async () => {
    const { client, deviceId } = await startSyncSession()
    const order = await orderEvent({ deviceId, folioSeq: 1 })
    const atOldPrice = await reseal({
      ...order,
      items: order.items.map((item) =>
        item.variantId === COREANA_QUESO.variantId
          ? { ...item, unitPriceCents: OLD_PRICE_CENTS, lineTotalCents: OLD_PRICE_CENTS * 2 }
          : item,
      ),
      totalCents: order.totalCents - (COREANA_QUESO.counterPriceCents - OLD_PRICE_CENTS) * 2,
      changeCents:
        (order.changeCents ?? 0) + (COREANA_QUESO.counterPriceCents - OLD_PRICE_CENTS) * 2,
    })

    const [result] = await syncResults(client, [atOldPrice])

    expect(result).toEqual({
      id: order.id,
      result: SYNC_RESULT.accepted,
      flags: [ORDER_FLAG.priceDrift],
    })
    expect((await storedOrder(order.id))?.flags).toBe(JSON.stringify([ORDER_FLAG.priceDrift]))
  })

  it("accepts a sale stamped in the future and flags it clock_skew", async () => {
    const { client, deviceId } = await startSyncSession()
    const soldAt = Date.now() + MAX_CLOCK_SKEW_MS + ONE_MINUTE_MS
    const order = await orderEvent({ deviceId, folioSeq: 1 }, { soldAt })

    const [result] = await syncResults(client, [order])

    expect(result).toEqual({
      id: order.id,
      result: SYNC_RESULT.accepted,
      flags: [ORDER_FLAG.clockSkew],
    })
  })

  it("does not flag a sale within the allowed clock skew", async () => {
    const { client, deviceId } = await startSyncSession()
    const soldAt = Date.now() + MAX_CLOCK_SKEW_MS - ONE_MINUTE_MS
    const order = await orderEvent({ deviceId, folioSeq: 1 }, { soldAt })

    const [result] = await syncResults(client, [order])

    expect(result).toEqual({ id: order.id, result: SYNC_RESULT.accepted })
  })

  it("accepts a DiDi Food record with its optional DiDi folio and no cash", async () => {
    const { client, deviceId } = await startSyncSession()
    const didi = {
      channel: CHANNEL.didiFood,
      paymentMethod: PAYMENT_METHOD.didiFood,
      cashReceivedCents: null,
      changeCents: null,
    }
    const withFolio = await orderEvent(
      { deviceId, folioSeq: 1 },
      { ...didi, externalRef: "DD-981" },
    )
    const withoutFolio = await orderEvent({ deviceId, folioSeq: 2 }, didi)

    const results = await syncResults(client, [withFolio, withoutFolio])

    expect(results.map((result) => result.result)).toEqual([
      SYNC_RESULT.accepted,
      SYNC_RESULT.accepted,
    ])
  })
})
