import { onlineManager, QueryClient } from "@tanstack/react-query"
import { screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { formatMxn } from "@workspace/contracts"
import { afterEach, describe, expect, it } from "vitest"
import { ROUTES } from "@/features/shared"
import { DASHBOARD_COPY } from "../constants/copy"
import { DASHBOARD_QUERY_KEYS } from "../queries/report-summary-query"
import { renderDashboard, respondWith } from "./support/render-dashboard"
import { buildWeekSummary } from "./support/summary-fixtures"

const THIS_WEEK = { from: "2026-11-16", to: "2026-11-22" }
// Friday 20 November 2026 at 12:00 in Mexico City, hours before the test's "now".
const SAVED_AT = Date.parse("2026-11-20T18:00:00.000Z")
const SAVED_BANNER = DASHBOARD_COPY.offline.title("20 de noviembre a las 12:00")
const HTTP_SERVER_ERROR = 500
const FULLY_COSTED = {
  coveredSalesCents: 875_001,
  uncoveredSalesCents: 0,
  coveredPct: 100,
  variantsWithoutCost: [],
}

function failingNetwork(): never {
  throw new TypeError("Failed to fetch")
}

function clientWithSavedWeek(updatedAt = SAVED_AT) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  queryClient.setQueryData(DASHBOARD_QUERY_KEYS.summary("week", THIS_WEEK), buildWeekSummary(), {
    updatedAt,
  })
  return queryClient
}

async function findSuppliesCard() {
  return within(await screen.findByRole("region", { name: DASHBOARD_COPY.supplies.title }))
}

afterEach(() => {
  onlineManager.setOnline(true)
})

describe("offline", () => {
  it("shows the saved week with the banner when the network fails", async () => {
    renderDashboard({ respond: failingNetwork, queryClient: clientWithSavedWeek() })

    expect(await screen.findByText(SAVED_BANNER)).toBeVisible()
    const sales = within(screen.getByRole("group", { name: DASHBOARD_COPY.kpis.sales }))
    expect(sales.getByText(formatMxn(875_001))).toBeVisible()
    expect(screen.queryByText(DASHBOARD_COPY.error.title)).not.toBeInTheDocument()
  })

  it("shows the saved week with the banner while the device is offline", async () => {
    onlineManager.setOnline(false)
    const { fetch } = renderDashboard({
      respond: respondWith(buildWeekSummary()),
      queryClient: clientWithSavedWeek(),
      online: false,
    })

    expect(await screen.findByText(SAVED_BANNER)).toBeVisible()
    expect(fetch).not.toHaveBeenCalled()
  })

  it("says the period was never loaded here when offline without a saved copy", async () => {
    onlineManager.setOnline(false)
    renderDashboard({ respond: respondWith(buildWeekSummary()), online: false })

    expect(await screen.findByText(DASHBOARD_COPY.offline.emptyDescription)).toBeVisible()
  })

  it("flags a saved copy as offline even when it is fresh enough not to refetch", async () => {
    // Saved just now (the real clock TanStack Query reads), so it is not stale yet.
    const queryClient = clientWithSavedWeek(Date.now())
    const { fetch } = renderDashboard({ respond: failingNetwork, queryClient, online: false })

    expect(await screen.findByText(DASHBOARD_COPY.offline.description)).toBeVisible()
    expect(fetch).not.toHaveBeenCalled()
  })
})

describe("loading and errors", () => {
  it("shows skeletons first, then an error with a retry that recovers", async () => {
    let failing = true
    renderDashboard({
      respond: () =>
        failing
          ? new Response(null, { status: HTTP_SERVER_ERROR })
          : Response.json(buildWeekSummary()),
    })

    expect(await screen.findByRole("status", { name: DASHBOARD_COPY.loading })).toBeInTheDocument()
    expect(await screen.findByText(DASHBOARD_COPY.error.title)).toBeVisible()
    failing = false
    await userEvent.setup().click(screen.getByRole("button", { name: DASHBOARD_COPY.error.retry }))
    expect(await screen.findByRole("group", { name: DASHBOARD_COPY.kpis.sales })).toBeVisible()
  })
})

describe("cost hints", () => {
  it("warns when the supplies balance is negative and hides coverage hints when all is costed", async () => {
    renderDashboard({
      respond: respondWith(
        buildWeekSummary({ suppliesBalanceCents: -12_345, costCoverage: FULLY_COSTED }),
      ),
    })

    const supplies = await findSuppliesCard()
    expect(supplies.getByText(DASHBOARD_COPY.supplies.negativeTitle)).toBeVisible()
    expect(supplies.getByText(formatMxn(-12_345))).toBeVisible()
    expect(
      supplies.getByRole("link", { name: DASHBOARD_COPY.supplies.catalogLink }),
    ).toHaveAttribute("href", ROUTES.catalog)
    expect(
      screen.queryByRole("alert", { name: DASHBOARD_COPY.coverage.title("100%") }),
    ).not.toBeInTheDocument()
    expect(
      supplies.queryByText(DASHBOARD_COPY.supplies.coverageHint("100%", 0), { exact: false }),
    ).not.toBeInTheDocument()
  })

  it("points to Catálogo from the supplies card while products have no cost", async () => {
    renderDashboard({ respond: respondWith(buildWeekSummary()) })

    const supplies = await findSuppliesCard()
    expect(
      supplies.getByText(DASHBOARD_COPY.supplies.coverageHint("72%", 2), { exact: false }),
    ).toBeVisible()
    expect(supplies.queryByText(DASHBOARD_COPY.supplies.negativeTitle)).not.toBeInTheDocument()
  })

  it("shows no margin when no sale has a known cost", async () => {
    const summary = buildWeekSummary()
    renderDashboard({
      respond: respondWith({
        ...summary,
        totals: { ...summary.totals, estimatedMarginCents: null },
      }),
    })

    const margin = within(
      await screen.findByRole("group", { name: DASHBOARD_COPY.kpis.estimatedMargin }),
    )
    expect(margin.getByText(DASHBOARD_COPY.kpis.noMargin)).toBeVisible()
  })
})
