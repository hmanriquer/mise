import type { Database } from "@workspace/db"
import type { ReportAggregates, ReportRanges } from "../types/report-aggregates"
import { buildReportQueries } from "./report-queries"

export function createReportRepository(db: Database) {
  return {
    // One db.batch(): one round trip to D1 for the whole report.
    async loadAggregates(ranges: ReportRanges): Promise<ReportAggregates> {
      const { period, allTime } = buildReportQueries(db, ranges)
      const [
        dailySales,
        dailyExpenses,
        currentLines,
        previousLines,
        allTimeLines,
        [allTimeSupplies],
      ] = await db.batch([...period, ...allTime])
      return {
        dailySales,
        dailyExpenses,
        currentLines,
        previousLines,
        allTimeLines,
        allTimeSuppliesCents: allTimeSupplies?.amountCents ?? 0,
      }
    },
  }
}

export type ReportRepository = ReturnType<typeof createReportRepository>
