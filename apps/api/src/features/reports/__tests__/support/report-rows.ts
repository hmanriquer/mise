import { rowsReadBy } from "../../../shared/__tests__/support/rows-read"
import { testDatabase } from "../../../shared/__tests__/support/test-database"
import { buildReportQueries } from "../../repositories/report-queries"
import type { ReportRanges } from "../../types/report-aggregates"

// Runs the exact statements of the report batch through D1 and adds up their rows_read.
export async function reportRowsRead(ranges: ReportRanges) {
  const { period, allTime } = buildReportQueries(testDatabase(), ranges)
  return { period: await rowsReadBy(period), allTime: await rowsReadBy(allTime) }
}
