import { z } from "zod"
import type { EnumValue } from "../enums/enum-values"
import { type BusinessDate, businessDateSchema } from "../time/business-date"

export const REPORT_PERIOD = {
  day: "day",
  week: "week",
  month: "month",
} as const

export const reportPeriodSchema = z.enum(REPORT_PERIOD)

export type ReportPeriod = EnumValue<typeof REPORT_PERIOD>

// Day numbers follow Date#getUTCDay (Sunday = 0). Weeks start on Monday.
const MONDAY = 1
export const WEEK_START = MONDAY

const DAYS_PER_WEEK = 7
const MS_PER_DAY = 86_400_000
const FIRST_DAY_OF_MONTH = 1
// Day 0 of the next month is the last day of this one.
const LAST_DAY_OFFSET = 0
const ISO_DATE_LENGTH = "YYYY-MM-DD".length
const INCLUDED_END_DAY = 1

export const dateRangeSchema = z.object({ from: businessDateSchema, to: businessDateSchema })

export type DateRange = z.infer<typeof dateRangeSchema>

// Business dates are calendar dates, so the math runs on UTC midnights with no time zone.
function toUtcMs(date: BusinessDate): number {
  return Date.parse(`${date}T00:00:00.000Z`)
}

function fromUtcMs(epochMs: number): BusinessDate {
  return new Date(epochMs).toISOString().slice(0, ISO_DATE_LENGTH)
}

function addDays(date: BusinessDate, days: number): BusinessDate {
  return fromUtcMs(toUtcMs(date) + days * MS_PER_DAY)
}

export function isCalendarDate(value: string): boolean {
  const epochMs = toUtcMs(value)
  return Number.isFinite(epochMs) && fromUtcMs(epochMs) === value
}

function weekRange(date: BusinessDate): DateRange {
  const weekday = new Date(toUtcMs(date)).getUTCDay()
  const daysSinceStart = (weekday - WEEK_START + DAYS_PER_WEEK) % DAYS_PER_WEEK
  const from = addDays(date, -daysSinceStart)
  return { from, to: addDays(from, DAYS_PER_WEEK - 1) }
}

function monthRange(date: BusinessDate): DateRange {
  const day = new Date(toUtcMs(date))
  const year = day.getUTCFullYear()
  const month = day.getUTCMonth()
  return {
    from: fromUtcMs(Date.UTC(year, month, FIRST_DAY_OF_MONTH)),
    to: fromUtcMs(Date.UTC(year, month + 1, LAST_DAY_OFFSET)),
  }
}

const RANGE_BY_PERIOD: Record<ReportPeriod, (date: BusinessDate) => DateRange> = {
  [REPORT_PERIOD.day]: (date) => ({ from: date, to: date }),
  [REPORT_PERIOD.week]: weekRange,
  [REPORT_PERIOD.month]: monthRange,
}

// The day, week (Monday to Sunday) or calendar month that contains `date`.
export function periodRange(period: ReportPeriod, date: BusinessDate): DateRange {
  return RANGE_BY_PERIOD[period](date)
}

export function previousPeriodRange(period: ReportPeriod, date: BusinessDate): DateRange {
  return periodRange(period, addDays(periodRange(period, date).from, -1))
}

export function nextPeriodRange(period: ReportPeriod, date: BusinessDate): DateRange {
  return periodRange(period, addDays(periodRange(period, date).to, 1))
}

// Both ends included: a single day counts 1.
export function countDaysInRange(range: DateRange): number {
  return (toUtcMs(range.to) - toUtcMs(range.from)) / MS_PER_DAY + INCLUDED_END_DAY
}

export function datesInRange(range: DateRange): BusinessDate[] {
  const dates: BusinessDate[] = []
  for (let date = range.from; date <= range.to; date = addDays(date, 1)) {
    dates.push(date)
  }
  return dates
}
