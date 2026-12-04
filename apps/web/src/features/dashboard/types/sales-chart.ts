import type { ReportSummary } from "@workspace/contracts"

export type DailySeries = ReportSummary["series"]

export interface SalesChartProps {
  series: DailySeries
}
