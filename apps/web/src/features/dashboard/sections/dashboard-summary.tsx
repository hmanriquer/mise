import type { ReportSummary } from "@workspace/contracts"
import { CoverageAlert } from "../components/coverage-alert"
import { KpiGrid } from "../components/kpi-grid"
import { SalesBreakdownCard } from "../components/sales-breakdown-card"
import { SalesChartCard } from "../components/sales-chart-card"
import { SuppliesCard } from "../components/supplies-card"
import { TopProductsCard } from "../components/top-products-card"
import { DASHBOARD_COPY } from "../constants/copy"

interface DashboardSummaryProps {
  summary: ReportSummary
  hasUpcomingDays: boolean
}

const NO_SUFFIX = ""

// Every figure comes straight from the API's summary; this only lays it out.
export function DashboardSummary({ summary, hasUpcomingDays }: DashboardSummaryProps) {
  const { costCoverage, totals } = summary
  const chartDescription =
    DASHBOARD_COPY.chart.description[summary.period] +
    (hasUpcomingDays ? DASHBOARD_COPY.chart.upcomingDays : NO_SUFFIX)

  return (
    <>
      {costCoverage.variantsWithoutCost.length > 0 ? (
        <CoverageAlert coverage={costCoverage} salesCents={totals.salesCents} />
      ) : null}
      <KpiGrid totals={totals} changes={summary.changes} />
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.4fr)_minmax(16rem,0.8fr)]">
        <SalesChartCard series={summary.series} description={chartDescription} />
        <SalesBreakdownCard
          byChannel={summary.byChannel}
          byPaymentMethod={summary.byPaymentMethod}
        />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <TopProductsCard products={summary.topProducts.byRevenue} />
        <SuppliesCard
          period={summary.period}
          suppliesBalanceCents={summary.suppliesBalanceCents}
          coverage={costCoverage}
          expensesByCategory={summary.expensesByCategory}
        />
      </div>
    </>
  )
}
