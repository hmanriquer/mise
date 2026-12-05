import type { BusinessDate } from "@workspace/contracts"

const MONTH_INDEX_OFFSET = 1
const DATE_PART_LENGTH = 2
const PAD_CHARACTER = "0"
const DATE_SEPARATOR = "-"

function pad(value: number): string {
  return String(value).padStart(DATE_PART_LENGTH, PAD_CHARACTER)
}

// The calendar picks local-midnight Dates; the tablero speaks business dates (YYYY-MM-DD).
export function toCalendarDate(date: BusinessDate): Date {
  const [year, month, day] = date.split(DATE_SEPARATOR).map(Number)
  return new Date(year ?? 0, (month ?? MONTH_INDEX_OFFSET) - MONTH_INDEX_OFFSET, day)
}

export function fromCalendarDate(date: Date): BusinessDate {
  const month = pad(date.getMonth() + MONTH_INDEX_OFFSET)
  return [String(date.getFullYear()), month, pad(date.getDate())].join(DATE_SEPARATOR)
}
