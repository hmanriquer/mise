import { createUuidV7, ORDER_ERROR, ORDER_FLAG, REPORT_PERIOD } from "@workspace/contracts"
import { describe, expect, it } from "vitest"
import { fetchSummary } from "../../shared/__tests__/support/report-client"
import { orderEvent } from "../../shared/__tests__/support/sync-events"
import { startSyncSession, syncResults } from "../../shared/__tests__/support/sync-session"
import { syncOrderHistory, VOID_REASON } from "./support/order-history"
import { fetchOrder, orderUrl } from "./support/order-requests"

const FIRST_LINE = 1
const CLOCK_SKEW_MS = 60 * 60 * 1000

describe("GET /api/v1/orders/:id", () => {
  it("returns the lines as sold, the totals, the cash fields, the folio and the device", async () => {
    const { client, deviceId, deviceCode } = await startSyncSession()
    const { cash17 } = await syncOrderHistory(client, deviceId)

    const detail = await fetchOrder(client, cash17.id)

    expect(detail).toMatchObject({
      id: cash17.id,
      folio: `${deviceCode}-001`,
      deviceId,
      deviceCode,
      businessDate: cash17.businessDate,
      soldAt: cash17.soldAt,
      channel: cash17.channel,
      paymentMethod: cash17.paymentMethod,
      totalCents: cash17.totalCents,
      estimatedCostCents: null,
      cashReceivedCents: cash17.cashReceivedCents,
      changeCents: cash17.changeCents,
      externalRef: null,
      flags: [],
      voidedAt: null,
      voidReason: null,
    })
    expect(detail.items).toEqual(
      cash17.items.map((item, index) => ({ ...item, lineNumber: index + FIRST_LINE })),
    )
  })

  it("returns the Folio DiDi, the customer name and the note of a DiDi order", async () => {
    const { client, deviceId } = await startSyncSession()
    const { didi18 } = await syncOrderHistory(client, deviceId)

    const detail = await fetchOrder(client, didi18.id)

    expect(detail).toMatchObject({
      externalRef: "DD-881",
      customerName: "Mariana",
      note: "Sin cebolla",
      cashReceivedCents: null,
      changeCents: null,
    })
  })

  it("shows the reason and time of a void, and leaves the order out of the totals", async () => {
    const { client, deviceId } = await startSyncSession()
    const { voided18, terminal18, didi18, orderVoid } = await syncOrderHistory(client, deviceId)

    const detail = await fetchOrder(client, voided18.id)
    const summary = await fetchSummary(client, REPORT_PERIOD.day, voided18.businessDate)

    expect(detail).toMatchObject({ voidReason: VOID_REASON, voidedAt: orderVoid.voidedAt })
    expect(summary.totals).toMatchObject({
      orderCount: 2,
      salesCents: terminal18.totalCents + didi18.totalCents,
    })
  })

  it("returns the flags the server set on sync", async () => {
    const { client, deviceId } = await startSyncSession()
    const skewed = await orderEvent(
      { deviceId, folioSeq: 1 },
      { soldAt: Date.now() + CLOCK_SKEW_MS },
    )
    await syncResults(client, [skewed])

    const detail = await fetchOrder(client, skewed.id)

    expect(detail.flags).toEqual([ORDER_FLAG.clockSkew])
  })

  it("answers 404 for an unknown order", async () => {
    const { client } = await startSyncSession()

    const response = await client.request(orderUrl(createUuidV7(Date.now())))

    expect(response.status).toBe(404)
    expect(await response.json()).toEqual({ error: ORDER_ERROR.notFound })
  })
})
