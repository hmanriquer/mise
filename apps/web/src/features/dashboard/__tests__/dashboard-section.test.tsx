import { screen, within } from "@testing-library/react"
import { formatMxn } from "@workspace/contracts"
import { describe, expect, it } from "vitest"
import { CHANNEL_LABELS, PAYMENT_METHOD_LABELS, ROUTES } from "@/features/shared"
import { DASHBOARD_COPY, EXPENSE_CATEGORY_LABELS } from "../constants/copy"
import { FAKE_CHART_LABEL, renderDashboard, respondWith } from "./support/render-dashboard"
import { buildWeekSummary } from "./support/summary-fixtures"

const SUMMARY = buildWeekSummary()
const { kpis } = DASHBOARD_COPY

function kpi(label: string) {
  return within(screen.getByRole("group", { name: label }))
}

function listItem(listName: string, itemName: string) {
  return within(
    within(screen.getByRole("list", { name: listName })).getByRole("listitem", { name: itemName }),
  )
}

async function renderMockWeek() {
  const rendered = renderDashboard({ respond: respondWith(SUMMARY) })
  await screen.findByRole("group", { name: kpis.sales })
  return rendered
}

describe("DashboardSection", () => {
  it("opens on this week, labelled as in the mock", async () => {
    const { requestedDates } = await renderMockWeek()

    expect(screen.getByRole("heading", { level: 1, name: DASHBOARD_COPY.title })).toBeVisible()
    expect(screen.getByText("Semana del 16 al 22 de noviembre")).toBeVisible()
    expect(requestedDates()).toEqual(["2026-11-16"])
  })

  it("shows every KPI exactly as the API computed it, with its change", async () => {
    await renderMockWeek()
    const { totals } = SUMMARY

    expect(kpi(kpis.sales).getByText(formatMxn(totals.salesCents))).toBeVisible()
    expect(kpi(kpis.sales).getByText("+14%")).toBeVisible()
    expect(kpi(kpis.expenses).getByText(formatMxn(totals.expensesCents))).toBeVisible()
    expect(kpi(kpis.expenses).getByText("-5%")).toBeVisible()
    expect(kpi(kpis.estimatedCost).getByText(formatMxn(totals.estimatedCostCents))).toBeVisible()
    expect(kpi(kpis.estimatedMargin).getByText(formatMxn(378_011))).toBeVisible()
    expect(kpi(kpis.cashFlow).getByText(formatMxn(totals.cashFlowCents))).toBeVisible()
    expect(kpi(kpis.cashFlow).getByText("+18%")).toBeVisible()
    expect(kpi(kpis.orders).getByText("68")).toBeVisible()
    expect(kpi(kpis.averageTicket).getByText(formatMxn(totals.averageTicketCents))).toBeVisible()
    expect(kpi(kpis.averageTicket).getByText(kpis.noComparisonDescription)).toBeInTheDocument()
  })

  it("explains the cost coverage with the amounts and a link to Catálogo", async () => {
    await renderMockWeek()

    const alert = within(screen.getByRole("alert", { name: DASHBOARD_COPY.coverage.title("72%") }))
    expect(
      alert.getByText(
        DASHBOARD_COPY.coverage.description(formatMxn(630_000), formatMxn(875_001), 2),
        { exact: false },
      ),
    ).toBeVisible()
    expect(alert.getByRole("link", { name: DASHBOARD_COPY.coverage.action })).toHaveAttribute(
      "href",
      ROUTES.catalog,
    )
  })

  it("passes the daily series to the chart untouched", async () => {
    await renderMockWeek()

    const days = within(screen.getByRole("list", { name: FAKE_CHART_LABEL })).getAllByRole(
      "listitem",
    )
    expect(days.map((day) => day.textContent)).toEqual(
      SUMMARY.series.map((day) => `${day.date} ${day.salesCents} ${day.expensesCents}`),
    )
    expect(
      screen.getByText(DASHBOARD_COPY.chart.upcomingDays.trim(), { exact: false }),
    ).toBeVisible()
  })

  it("shows how it sold by channel and payment method, with amounts and shares", async () => {
    await renderMockWeek()
    const { byChannel, byPaymentMethod } = DASHBOARD_COPY.breakdown

    const counter = listItem(byChannel, CHANNEL_LABELS.counter)
    expect(counter.getByText(formatMxn(665_000))).toBeVisible()
    expect(counter.getByText("76%")).toBeVisible()
    const cash = listItem(byPaymentMethod, PAYMENT_METHOD_LABELS.cash)
    expect(cash.getByText(formatMxn(482_000))).toBeVisible()
    expect(cash.getByText("55.1%")).toBeVisible()
    const didi = listItem(byPaymentMethod, PAYMENT_METHOD_LABELS.didi_food)
    expect(didi.getByText(formatMxn(210_001))).toBeVisible()
  })

  it("ranks top products by revenue and lists the period's expenses", async () => {
    await renderMockWeek()

    const products = within(
      screen.getByRole("table", { name: DASHBOARD_COPY.topProducts.title }),
    ).getAllByRole("row")
    expect(products.map((row) => row.textContent)).toEqual([
      "ProductoPiezasVentas",
      `Papas preparadas16${formatMxn(96_000)}`,
      `Banderilla · Flamin' Hot · Combinada14${formatMxn(58_800)}`,
      `Refresco19${formatMxn(57_000)}`,
    ])
    const supplies = within(screen.getByRole("region", { name: DASHBOARD_COPY.supplies.title }))
    expect(supplies.getByText(formatMxn(164_009))).toBeVisible()
    const expenses = supplies.getByRole("table", { name: DASHBOARD_COPY.supplies.expenses.week })
    expect(
      within(expenses).getByRole("row", {
        name: `${EXPENSE_CATEGORY_LABELS.supplies} ${formatMxn(182_003)}`,
      }),
    ).toBeVisible()
  })
})
