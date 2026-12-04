import {
  type DateRange,
  periodRange,
  previousPeriodRange,
  type ReportSummary,
  type ReportSummaryQuery,
  type ReportTotals,
} from "@workspace/contracts"
import { buildDailySeries } from "../helpers/daily-series"
import { type LineCosts, summarizeLineCosts, toCostCoverage } from "../helpers/line-costs"
import {
  expensesByCategory,
  salesByChannel,
  salesByPaymentMethod,
} from "../helpers/report-breakdowns"
import { compareTotals } from "../helpers/report-changes"
import { buildTotals, rowsInRange, sumAmounts, sumSales } from "../helpers/report-totals"
import { rankTopProducts } from "../helpers/top-products"
import type { ReportRepository } from "../repositories/report-repository"
import type { ReportAggregates } from "../types/report-aggregates"

type ReportServiceDependencies = { reports: ReportRepository }

function totalsFor(
  aggregates: ReportAggregates,
  range: DateRange,
  lineCosts: LineCosts,
): ReportTotals {
  return buildTotals({
    ...sumSales(rowsInRange(aggregates.dailySales, range)),
    expensesCents: sumAmounts(rowsInRange(aggregates.dailyExpenses, range)),
    coveredSalesCents: lineCosts.coveredSalesCents,
    estimatedCostCents: lineCosts.estimatedCostCents,
  })
}

// "Insumos por consumir": what was bought to be consumed minus what sales have consumed.
function suppliesBalance(aggregates: ReportAggregates): number {
  const soldCost = summarizeLineCosts(aggregates.allTimeLines).estimatedCostCents
  return aggregates.allTimeSuppliesCents - soldCost
}

// Combines the aggregate rows of one batch into the report. Every formula lives here or in
// the helpers it calls, so the web app does no money math.
export function createReportService({ reports }: ReportServiceDependencies) {
  return {
    async summarize({ period, date }: ReportSummaryQuery): Promise<ReportSummary> {
      const range = periodRange(period, date)
      const previousRange = previousPeriodRange(period, date)
      const aggregates = await reports.loadAggregates({ range, previousRange })
      const lineCosts = summarizeLineCosts(aggregates.currentLines)
      const sales = rowsInRange(aggregates.dailySales, range)
      const totals = totalsFor(aggregates, range, lineCosts)
      const previousTotals = totalsFor(
        aggregates,
        previousRange,
        summarizeLineCosts(aggregates.previousLines),
      )
      return {
        period,
        range,
        totals,
        previousRange,
        previousTotals,
        changes: compareTotals(totals, previousTotals),
        costCoverage: toCostCoverage(lineCosts),
        byChannel: salesByChannel(sales),
        byPaymentMethod: salesByPaymentMethod(sales),
        expensesByCategory: expensesByCategory(rowsInRange(aggregates.dailyExpenses, range)),
        topProducts: rankTopProducts(aggregates.currentLines),
        series: buildDailySeries(range, aggregates.dailySales, aggregates.dailyExpenses),
        suppliesBalanceCents: suppliesBalance(aggregates),
      }
    },
  }
}

export type ReportService = ReturnType<typeof createReportService>
