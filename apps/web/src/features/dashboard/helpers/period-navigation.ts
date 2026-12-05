import {
  type BusinessDate,
  type DateRange,
  nextPeriodRange,
  periodRange,
  previousPeriodRange,
  REPORT_PERIOD,
  type ReportPeriod,
} from "@workspace/contracts"
import type { DashboardSearch } from "../types/dashboard-search"

export const DEFAULT_PERIOD: ReportPeriod = REPORT_PERIOD.week

export interface PeriodView {
  period: ReportPeriod
  // The day the period was picked from; switching Día / Semana / Mes keeps it.
  anchor: BusinessDate
  range: DateRange
}

function contains(range: DateRange, date: BusinessDate): boolean {
  return range.from <= date && date <= range.to
}

// Inside the current period the anchor is today, so switching to Día lands on today.
function anchorIn(range: DateRange, today: BusinessDate): BusinessDate {
  return contains(range, today) ? today : range.from
}

export function resolvePeriodView(search: DashboardSearch, today: BusinessDate): PeriodView {
  const period = search.period ?? DEFAULT_PERIOD
  const anchor = search.date ?? today
  return { period, anchor, range: periodRange(period, anchor) }
}

export function searchForPrevious(view: PeriodView, today: BusinessDate): DashboardSearch {
  const range = previousPeriodRange(view.period, view.anchor)
  return { period: view.period, date: anchorIn(range, today) }
}

export function searchForNext(view: PeriodView, today: BusinessDate): DashboardSearch {
  const range = nextPeriodRange(view.period, view.anchor)
  return { period: view.period, date: anchorIn(range, today) }
}

export function searchForPeriod(view: PeriodView, period: ReportPeriod): DashboardSearch {
  return { period, date: view.anchor }
}

export function searchForDate(view: PeriodView, date: BusinessDate): DashboardSearch {
  return { period: view.period, date }
}

// The future has no sales yet, so the tablero stops at the period that contains today.
export function canGoForward(view: PeriodView, today: BusinessDate): boolean {
  return view.range.to < today
}

// Days of the period after today, still without sales; the chart says so.
export function hasUpcomingDays(view: PeriodView, today: BusinessDate): boolean {
  return view.range.to > today
}
