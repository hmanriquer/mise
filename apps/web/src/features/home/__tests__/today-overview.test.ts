import { describe, expect, it, vi } from "vitest"
import { createApiClient } from "@/features/shared"
import { fixedClock } from "@/test/fakes"
import { createApiHomeDataSource } from "../helpers/create-api-home-data-source"
import { combineTodayTotals, EMPTY_DAY_SUMMARY, latestTickets } from "../helpers/today-overview"
import { buildTicket, queuedEveningTickets, SYNCED_DAY } from "./support/today-fixtures"

describe("combineTodayTotals", () => {
  it("adds the sales still queued on this device to the server's summary", () => {
    const synced = buildTicket({ queued: false })

    expect(combineTodayTotals(SYNCED_DAY, [synced, ...queuedEveningTickets()])).toEqual({
      salesCents: 273_500,
      orderCount: 21,
      averageTicketCents: 13_024,
    })
  })

  it("keeps the server's numbers when nothing is queued", () => {
    expect(combineTodayTotals(SYNCED_DAY, [buildTicket()])).toEqual(SYNCED_DAY)
  })

  it("reports a zero average for an empty day", () => {
    expect(combineTodayTotals(EMPTY_DAY_SUMMARY, [])).toEqual(EMPTY_DAY_SUMMARY)
  })
})

describe("latestTickets", () => {
  it("lists the newest ticket first", () => {
    expect(latestTickets(queuedEveningTickets()).map((ticket) => ticket.folio)).toEqual([
      "A-045",
      "A-044",
      "A-043",
    ])
  })
})

describe("createApiHomeDataSource", () => {
  it("asks the reports API for today's business date and keeps its totals", async () => {
    // Friday 20 November 2026, 23:30 in Mexico City, already Saturday in UTC.
    const lateFriday = Date.parse("2026-11-21T05:30:00.000Z")
    const totals = { ...SYNCED_DAY, expensesCents: 0, estimatedCostCents: 0 }
    const fetch = vi.fn(async (_request: Request) => Response.json(reportBody(totals)))
    const api = createApiClient({
      onSessionExpired: vi.fn(),
      fetch: fetch as typeof globalThis.fetch,
    })

    const summary = await createApiHomeDataSource({
      api,
      clock: fixedClock(lateFriday),
      localTickets: { listToday: async () => [] },
    }).fetchDaySummary()

    expect(summary).toEqual(SYNCED_DAY)
    const url = new URL(fetch.mock.calls[0]?.[0].url ?? "")
    expect(url.searchParams.get("period")).toBe("day")
    expect(url.searchParams.get("date")).toBe("2026-11-20")
  })

  it("lists this device's tickets from the local ticket reader", async () => {
    const tickets = queuedEveningTickets()
    const api = createApiClient({ onSessionExpired: vi.fn() })

    const listed = await createApiHomeDataSource({
      api,
      clock: fixedClock(Date.now()),
      localTickets: { listToday: async () => tickets },
    }).listLocalTickets()

    expect(listed).toEqual(tickets)
  })
})

function reportBody(
  totals: typeof SYNCED_DAY & { expensesCents: number; estimatedCostCents: number },
) {
  const fullTotals = { ...totals, estimatedMarginCents: null, cashFlowCents: totals.salesCents }
  const range = { from: "2026-11-20", to: "2026-11-20" }
  return {
    period: "day",
    range,
    totals: fullTotals,
    previousRange: { from: "2026-11-19", to: "2026-11-19" },
    previousTotals: fullTotals,
    changes: Object.fromEntries(
      Object.keys(fullTotals).map((kpi) => [kpi, { delta: 0, pct: null }]),
    ),
    costCoverage: {
      coveredSalesCents: 0,
      uncoveredSalesCents: 0,
      coveredPct: 0,
      variantsWithoutCost: [],
    },
    byChannel: [],
    byPaymentMethod: [],
    expensesByCategory: [],
    topProducts: { byQuantity: [], byRevenue: [] },
    series: [{ date: "2026-11-20", salesCents: totals.salesCents, expensesCents: 0 }],
    suppliesBalanceCents: 0,
  }
}
