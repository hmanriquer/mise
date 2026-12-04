import { BUSINESS_TIME_ZONE } from "@workspace/contracts"
import { SHARED_COPY } from "../constants/copy"

const DATE_LOCALE = "es-MX"

const dayPartsFormatter = new Intl.DateTimeFormat(DATE_LOCALE, {
  timeZone: BUSINESS_TIME_ZONE,
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
})

const clockTimeFormatter = new Intl.DateTimeFormat(DATE_LOCALE, {
  timeZone: BUSINESS_TIME_ZONE,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
})

function dayPartsOf(epochMs: number) {
  const parts = dayPartsFormatter.formatToParts(epochMs)
  const partValue = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? ""
  const weekday = partValue("weekday")
  return {
    weekday: weekday.charAt(0).toLocaleUpperCase(DATE_LOCALE) + weekday.slice(1),
    day: partValue("day"),
    month: partValue("month"),
    year: partValue("year"),
  }
}

// "Viernes 20 de noviembre", as the shell header shows it.
export function formatDayAndMonth(epochMs: number): string {
  const { weekday, day, month } = dayPartsOf(epochMs)
  return SHARED_COPY.dates.dayAndMonth(weekday, day, month)
}

// "Viernes 20 de noviembre de 2026", as Inicio shows it.
export function formatFullDate(epochMs: number): string {
  return SHARED_COPY.dates.withYear(formatDayAndMonth(epochMs), dayPartsOf(epochMs).year)
}

// "12 de noviembre de 2026", without the weekday (Ajustes: passkeys and devices).
export function formatCalendarDate(epochMs: number): string {
  const { day, month, year } = dayPartsOf(epochMs)
  return SHARED_COPY.dates.calendarDate(day, month, year)
}

// "21:14", in the business time zone.
export function formatClockTime(epochMs: number): string {
  return clockTimeFormatter.format(epochMs)
}
