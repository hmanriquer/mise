import { describe, expect, it } from "vitest"
import { buildOrdersOverview, OVERVIEW_STATUS } from "../helpers/orders-overview"
import { resolveOrdersView } from "../helpers/orders-view"
import {
  buildLocalOrder,
  buildSummary,
  listResponse,
  TODAY,
  YESTERDAY,
} from "./support/order-fixtures"

const ONLINE_TODAY = resolveOrdersView({}, TODAY, false)
const OFFLINE_TODAY = resolveOrdersView({}, TODAY, true)
const SERVER_TOTALS = { orderCount: 1, salesCents: 8500, voidedCount: 0, voidedCents: 0 }

describe("buildOrdersOverview", () => {
  it("waits for the server online", () => {
    const overview = buildOrdersOverview({
      view: ONLINE_TODAY,
      local: [buildLocalOrder()],
      server: { failed: false, data: undefined },
    })

    expect(overview).toMatchObject({ status: OVERVIEW_STATUS.loading, rows: [], totals: null })
  })

  it("lists only this device's sales offline", () => {
    const local = [buildLocalOrder()]

    const overview = buildOrdersOverview({
      view: OFFLINE_TODAY,
      local,
      server: { failed: false, data: undefined },
    })

    expect(overview.status).toBe(OVERVIEW_STATUS.ready)
    expect(overview.rows.map((row) => row.id)).toEqual([local[0]?.id])
    expect(overview.totals).toMatchObject({ orderCount: 1, queuedCount: 1 })
  })

  it("keeps today's device sales when the server list fails", () => {
    const overview = buildOrdersOverview({
      view: ONLINE_TODAY,
      local: [buildLocalOrder()],
      server: { failed: true, data: undefined },
    })

    expect(overview.status).toBe(OVERVIEW_STATUS.failed)
    expect(overview.rows).toHaveLength(1)
  })

  it("merges queued sales into today's first page and totals", () => {
    const queued = buildLocalOrder()
    const overview = buildOrdersOverview({
      view: ONLINE_TODAY,
      local: [queued],
      server: { failed: false, data: listResponse([buildSummary()], SERVER_TOTALS) },
    })

    expect(overview.rows.map((row) => row.queued)).toEqual([true, false])
    expect(overview.totals).toMatchObject({ orderCount: 2, salesCents: 15_500, queuedCount: 1 })
  })

  it("leaves queued sales off other pages and other dates", () => {
    const data = listResponse([buildSummary()], SERVER_TOTALS)
    const local = [buildLocalOrder()]
    const secondPage = resolveOrdersView({ page: 2 }, TODAY, false)
    const yesterday = resolveOrdersView({ date: YESTERDAY }, TODAY, false)

    for (const view of [secondPage, yesterday]) {
      const overview = buildOrdersOverview({ view, local, server: { failed: false, data } })
      expect(overview.rows.map((row) => row.queued)).toEqual([false])
    }
  })
})
