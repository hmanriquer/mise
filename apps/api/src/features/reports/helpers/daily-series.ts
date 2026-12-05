import { type DateRange, datesInRange, type ReportSummary } from "@workspace/contracts"
import type { DailyExpensesRow, DailySalesRow } from "../types/report-aggregates"
import { sumAmounts, sumSales } from "./report-totals"

// Zero-filled, so the chart draws every day of the period with no client math.
export function buildDailySeries(
  range: DateRange,
  dailySales: readonly DailySalesRow[],
  dailyExpenses: readonly DailyExpensesRow[],
): ReportSummary["series"] {
  return datesInRange(range).map((date) => ({
    date,
    salesCents: sumSales(dailySales.filter((row) => row.businessDate === date)).salesCents,
    expensesCents: sumAmounts(dailyExpenses.filter((row) => row.businessDate === date)),
  }))
}
