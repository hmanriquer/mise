import {
  CHANNEL,
  FIRST_PAGE,
  ORDER_STATUS,
  ORDERS_PAGE_SIZE,
  PAYMENT_METHOD,
} from "@workspace/contracts"
import { describe, expect, it } from "vitest"
import { insertBulkOrders } from "../../shared/__tests__/support/bulk-orders"
import { createOwnerClient } from "../../shared/__tests__/support/owner-client"
import { startSyncSession } from "../../shared/__tests__/support/sync-session"
import { HISTORY_RANGE, syncOrderHistory } from "./support/order-history"
import { fetchOrders, ordersUrl } from "./support/order-requests"

const EXTRA_ORDERS = 3

type HistoryOrder = Exclude<keyof Awaited<ReturnType<typeof syncOrderHistory>>, "orderVoid">

function idsOf(response: { items: { id: string }[] }): string[] {
  return response.items.map((item) => item.id)
}

describe("GET /api/v1/orders", () => {
  it("lists the orders of the range newest first, voided ones included", async () => {
    const { client, deviceId } = await startSyncSession()
    const history = await syncOrderHistory(client, deviceId)

    const response = await fetchOrders(client, HISTORY_RANGE)

    expect(idsOf(response)).toEqual([
      history.voided18.id,
      history.didi18.id,
      history.terminal18.id,
      history.cash17.id,
    ])
    expect(response).toMatchObject({
      page: FIRST_PAGE,
      pageSize: ORDERS_PAGE_SIZE,
      totalItems: 4,
      totalPages: 1,
    })
    expect(response.items[0]).toMatchObject({
      folio: "A-003",
      businessDate: "2026-11-18",
      soldAt: history.voided18.soldAt,
      totalCents: history.voided18.totalCents,
      voidedAt: expect.any(Number),
    })
  })

  it.each<{ filter: Record<string, string>; expected: HistoryOrder[] }>([
    { filter: { channel: CHANNEL.didiFood }, expected: ["didi18"] },
    { filter: { paymentMethod: PAYMENT_METHOD.cash }, expected: ["voided18", "cash17"] },
    { filter: { status: ORDER_STATUS.voided }, expected: ["voided18"] },
    {
      filter: { status: ORDER_STATUS.active, channel: CHANNEL.counter },
      expected: ["terminal18", "cash17"],
    },
  ])("filters by $filter", async ({ filter, expected }) => {
    const { client, deviceId } = await startSyncSession()
    const history = await syncOrderHistory(client, deviceId)

    const response = await fetchOrders(client, { ...HISTORY_RANGE, ...filter })

    expect(idsOf(response)).toEqual(expected.map((name) => history[name].id))
    expect(response.totalItems).toBe(expected.length)
  })

  it("totals the range with voided orders apart, whatever the status filter or page", async () => {
    const { client, deviceId } = await startSyncSession()
    const { cash17, terminal18, didi18, voided18 } = await syncOrderHistory(client, deviceId)
    const live = [cash17, terminal18, didi18]
    const expected = {
      orderCount: live.length,
      salesCents: live.reduce((sum, order) => sum + order.totalCents, 0),
      voidedCount: 1,
      voidedCents: voided18.totalCents,
    }

    const all = await fetchOrders(client, HISTORY_RANGE)
    const voided = await fetchOrders(client, { ...HISTORY_RANGE, status: ORDER_STATUS.voided })
    const didi = await fetchOrders(client, { ...HISTORY_RANGE, channel: CHANNEL.didiFood })

    expect(all.totals).toEqual(expected)
    expect(voided.totals).toEqual(expected)
    expect(didi.totals).toEqual({
      orderCount: 1,
      salesCents: didi18.totalCents,
      voidedCount: 0,
      voidedCents: 0,
    })
  })

  it("pages through every order once, in a stable order", async () => {
    const { client, deviceId } = await startSyncSession()
    const day = { from: "2026-11-18", to: "2026-11-18" }
    await insertBulkOrders(deviceId, day, ORDERS_PAGE_SIZE + EXTRA_ORDERS)

    const first = await fetchOrders(client, day)
    const second = await fetchOrders(client, { ...day, page: "2" })
    const third = await fetchOrders(client, { ...day, page: "3" })

    expect(first).toMatchObject({ totalItems: ORDERS_PAGE_SIZE + EXTRA_ORDERS, totalPages: 2 })
    expect(first.items).toHaveLength(ORDERS_PAGE_SIZE)
    expect(second.items).toHaveLength(EXTRA_ORDERS)
    expect(third.items).toEqual([])
    expect(new Set([...idsOf(first), ...idsOf(second)]).size).toBe(ORDERS_PAGE_SIZE + EXTRA_ORDERS)
  })

  it("answers an empty page when nothing was sold", async () => {
    const { client } = await startSyncSession()

    const response = await fetchOrders(client, HISTORY_RANGE)

    expect(response).toMatchObject({ items: [], totalItems: 0, totalPages: 0 })
    expect(response.totals).toEqual({
      orderCount: 0,
      salesCents: 0,
      voidedCount: 0,
      voidedCents: 0,
    })
  })

  it.each<Record<string, string>>([
    { from: "2026-11-18", to: "2026-11-17" },
    { from: "2026-11-18" },
    { ...HISTORY_RANGE, status: "borrado" },
    { ...HISTORY_RANGE, page: "0" },
  ])("rejects the query %o", async (query) => {
    const { client } = await startSyncSession()

    const response = await client.request(ordersUrl(query))

    expect(response.status).toBe(400)
  })

  it("requires a session", async () => {
    const response = await createOwnerClient().request(ordersUrl(HISTORY_RANGE))

    expect(response.status).toBe(401)
  })
})
