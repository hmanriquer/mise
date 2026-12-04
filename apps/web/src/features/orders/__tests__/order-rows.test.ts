import { CHANNEL, ORDER_STATUS, PAYMENT_METHOD } from "@workspace/contracts"
import { describe, expect, it } from "vitest"
import { LOCAL_ORDER_SYNC_STATE } from "@/features/sync"
import { listRows, localRows } from "../helpers/order-rows"
import { offlineTotals, onlineTotals } from "../helpers/orders-totals"
import { buildLocalOrder, buildSummary, NO_TOTALS, soldMinutesAgo } from "./support/order-fixtures"

const ALL = { status: ORDER_STATUS.all }
const SYNCED = { state: LOCAL_ORDER_SYNC_STATE.synced }

describe("listRows (today, online)", () => {
  it("puts queued sales on top of the server's page, newest first, without duplicates", () => {
    const synced = buildLocalOrder({ sync: SYNCED, order: { soldAt: soldMinutesAgo(30) } })
    const queued = buildLocalOrder({ order: { soldAt: soldMinutesAgo(2) } })
    const server = [
      buildSummary({ id: synced.id, soldAt: synced.order.soldAt }),
      buildSummary({ soldAt: soldMinutesAgo(40) }),
    ]

    const rows = listRows(server, [synced, queued], ALL)

    expect(rows.map((row) => [row.id, row.queued])).toEqual([
      [queued.id, true],
      [synced.id, false],
      [server[1]?.id, false],
    ])
  })

  it("shows a void queued on this device before the server has it", () => {
    const voidedHere = buildLocalOrder({ sync: SYNCED, voidedAt: soldMinutesAgo(1) })
    const server = [buildSummary({ id: voidedHere.id })]

    const [row] = listRows(server, [voidedHere], ALL)

    expect(row?.voidedAt).toBe(soldMinutesAgo(1))
  })

  it("adds only the queued sales that match the filters", () => {
    const didi = buildLocalOrder({
      order: { channel: CHANNEL.didiFood, paymentMethod: PAYMENT_METHOD.didiFood },
    })
    const voided = buildLocalOrder({ voidedAt: soldMinutesAgo(1) })
    const counter = buildLocalOrder()

    const rows = listRows([], [didi, voided, counter], {
      channel: CHANNEL.counter,
      status: ORDER_STATUS.active,
    })

    expect(rows.map((row) => row.id)).toEqual([counter.id])
  })
})

describe("localRows (offline)", () => {
  it("lists every sale of this device with its sync state", () => {
    const synced = buildLocalOrder({ sync: SYNCED, order: { soldAt: soldMinutesAgo(10) } })
    const queued = buildLocalOrder({ order: { soldAt: soldMinutesAgo(1) } })

    const rows = localRows([synced, queued], { status: ORDER_STATUS.voided })

    expect(rows).toEqual([])
    expect(localRows([synced, queued], ALL).map((row) => row.queued)).toEqual([true, false])
  })
})

describe("totals", () => {
  it("adds queued sales to the server's totals and counts them", () => {
    const queued = localRows([buildLocalOrder({ order: { totalCents: 4500 } })], ALL)
    const server = { orderCount: 18, salesCents: 248_000, voidedCount: 1, voidedCents: 4500 }

    expect(onlineTotals(server, queued)).toEqual({
      orderCount: 19,
      salesCents: 252_500,
      voidedCount: 1,
      voidedCents: 4500,
      queuedCount: 1,
    })
  })

  it("totals this device's sales offline, voided ones apart", () => {
    const rows = localRows(
      [
        buildLocalOrder({ sync: SYNCED, order: { totalCents: 8500 } }),
        buildLocalOrder({ order: { totalCents: 6000 } }),
        buildLocalOrder({ voidedAt: soldMinutesAgo(1), order: { totalCents: 4500 } }),
      ],
      ALL,
    )

    expect(offlineTotals(rows)).toEqual({
      orderCount: 2,
      salesCents: 14_500,
      voidedCount: 1,
      voidedCents: 4500,
      queuedCount: 2,
    })
    expect(offlineTotals([])).toEqual({ ...NO_TOTALS, queuedCount: 0 })
  })
})
