import {
  type BusinessDate,
  type DateRange,
  REPORT_PERIOD,
  type ReportPeriod,
  toBusinessDate,
} from "@workspace/contracts"
import { formatClockTime } from "@/features/shared"
import { DASHBOARD_COPY } from "../constants/copy"

const DATE_LOCALE = "es-MX"
// Business dates are calendar dates: formatting them at UTC midnight in UTC keeps the day.
const CALENDAR_TIME_ZONE = "UTC"

const datePartsFormatter = new Intl.DateTimeFormat(DATE_LOCALE, {
  timeZone: CALENDAR_TIME_ZONE,
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
})

const shortWeekdayFormatter = new Intl.DateTimeFormat(DATE_LOCALE, {
  timeZone: CALENDAR_TIME_ZONE,
  weekday: "short",
})

function toUtcMidnight(date: BusinessDate): number {
  return Date.parse(`${date}T00:00:00.000Z`)
}

function capitalize(text: string): string {
  return text.charAt(0).toLocaleUpperCase(DATE_LOCALE) + text.slice(1)
}

function partsOf(date: BusinessDate) {
  const parts = datePartsFormatter.formatToParts(toUtcMidnight(date))
  const partValue = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? ""
  return {
    weekday: partValue("weekday"),
    day: partValue("day"),
    month: partValue("month"),
    year: partValue("year"),
  }
}

type DateParts = ReturnType<typeof partsOf>

function monthDay({ day, month }: DateParts): string {
  return DASHBOARD_COPY.period.dayOfMonth(day, month)
}

function withYear(parts: DateParts): string {
  return DASHBOARD_COPY.period.withYear(monthDay(parts), parts.year)
}

// "16 de noviembre", plus the year only when it is not the current one.
function dayOfMonth(date: BusinessDate, today: BusinessDate): string {
  const parts = partsOf(date)
  return parts.year === partsOf(today).year ? monthDay(parts) : withYear(parts)
}

function weekLabel({ from, to }: DateRange, today: BusinessDate): string {
  const start = partsOf(from)
  const end = partsOf(to)
  if (start.year !== end.year) {
    return DASHBOARD_COPY.period.week(withYear(start), withYear(end))
  }
  const startLabel = start.month === end.month ? start.day : monthDay(start)
  return DASHBOARD_COPY.period.week(startLabel, dayOfMonth(to, today))
}

function dayLabel({ from }: DateRange, today: BusinessDate): string {
  const weekday = capitalize(partsOf(from).weekday)
  return DASHBOARD_COPY.period.weekdayAndDay(weekday, dayOfMonth(from, today))
}

function monthLabel({ from }: DateRange): string {
  const { month, year } = partsOf(from)
  return DASHBOARD_COPY.period.withYear(capitalize(month), year)
}

const LABEL_BY_PERIOD: Record<ReportPeriod, (range: DateRange, today: BusinessDate) => string> = {
  [REPORT_PERIOD.day]: dayLabel,
  [REPORT_PERIOD.week]: weekLabel,
  [REPORT_PERIOD.month]: monthLabel,
}

// "Viernes 20 de noviembre", "Semana del 16 al 22 de noviembre", "Noviembre de 2026".
export function formatPeriodLabel(period: ReportPeriod, range: DateRange, today: BusinessDate) {
  return LABEL_BY_PERIOD[period](range, today)
}

// "Lun 16", the chart's axis label for a day.
export function formatDayTick(date: BusinessDate): string {
  const weekday = capitalize(shortWeekdayFormatter.format(toUtcMidnight(date)))
  return DASHBOARD_COPY.period.weekdayAndDay(weekday, partsOf(date).day)
}

// "20 de noviembre a las 21:14", when the saved numbers were loaded.
export function formatSavedAt(epochMs: number, today: BusinessDate): string {
  const day = dayOfMonth(toBusinessDate(epochMs), today)
  return DASHBOARD_COPY.offline.savedAt(day, formatClockTime(epochMs))
}
