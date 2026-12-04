import { z } from "zod"
import { countDaysInRange, type DateRange, isCalendarDate } from "../reports/report-period"
import { businessDateSchema } from "../time/business-date"

// Under `${API_PATH_PREFIX}${API_VERSION_PREFIX}`.
export const EXPORT_ORDERS_PATH = "/exports/orders.csv"
export const EXPORT_EXPENSES_PATH = "/exports/expenses.csv"

// A whole year, leap day included. Longer ranges risk the Worker's per-request limits.
export const EXPORT_MAX_RANGE_DAYS = 366

export const EXPORT_ERROR = {
  rangeTooLarge: "export_range_too_large",
} as const

const calendarDateSchema = businessDateSchema.refine(isCalendarDate)

// Both ends are business dates and both are included.
export const exportRangeQuerySchema = z
  .object({ from: calendarDateSchema, to: calendarDateSchema })
  .refine((range) => range.from <= range.to)

export type ExportRangeQuery = z.infer<typeof exportRangeQuerySchema>

export function isWithinExportLimit(range: DateRange): boolean {
  return countDaysInRange(range) <= EXPORT_MAX_RANGE_DAYS
}
