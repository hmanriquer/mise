import {
  type BusinessDate,
  countDaysInRange,
  type DateRange,
  isWithinExportLimit,
  periodRange,
  REPORT_PERIOD,
} from "@workspace/contracts"
import { EXPORTS_COPY } from "../constants/copy"

const COPY = EXPORTS_COPY.dialog
const DATE_LOCALE = "es-MX"
// Business dates are calendar dates: formatting their UTC midnight in UTC keeps the day.
const CALENDAR_TIME_ZONE = "UTC"
const UTC_MIDNIGHT = "T00:00:00.000Z"

const partsFormatter = new Intl.DateTimeFormat(DATE_LOCALE, {
  timeZone: CALENDAR_TIME_ZONE,
  day: "numeric",
  month: "long",
  year: "numeric",
})

function partsOf(date: BusinessDate) {
  const parts = partsFormatter.formatToParts(Date.parse(`${date}${UTC_MIDNIGHT}`))
  const partValue = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? ""
  return { day: partValue("day"), month: partValue("month"), year: partValue("year") }
}

// The start says only what differs from the end: "1", "28 de octubre", "29 de diciembre de 2025".
function startLabel(from: ReturnType<typeof partsOf>, to: ReturnType<typeof partsOf>): string {
  if (from.year !== to.year) {
    return COPY.withYear(COPY.dayOfMonth(from.day, from.month), from.year)
  }
  return from.month === to.month ? from.day : COPY.dayOfMonth(from.day, from.month)
}

// "Del 1 al 20 de noviembre de 2026 · 20 días"
export function describeRange(range: DateRange): string {
  const to = partsOf(range.to)
  const end = COPY.withYear(COPY.dayOfMonth(to.day, to.month), to.year)
  if (range.from === range.to) {
    return COPY.singleDay(end)
  }
  const days = COPY.days(countDaysInRange(range))
  return COPY.rangeLabel(startLabel(partsOf(range.from), to), end, days)
}

// "Otro rango de fechas…" opens on this month so far, as the mock does.
export function defaultCustomRange(today: BusinessDate): DateRange {
  return { from: periodRange(REPORT_PERIOD.month, today).from, to: today }
}

// Ordered and within EXPORT_MAX_RANGE_DAYS, as the API requires.
export function isExportableRange(range: DateRange): boolean {
  return range.from <= range.to && isWithinExportLimit(range)
}
