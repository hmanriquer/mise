import { isCalendarDate } from "../reports/report-period"
import { businessDateSchema } from "../time/business-date"

const calendarDateSchema = businessDateSchema.refine(isCalendarDate)

// Inclusive business dates. Lists read only this range of their business_date index.
export const dateRangeQueryShape = { from: calendarDateSchema, to: calendarDateSchema }

export function isOrderedRange(range: { from: string; to: string }): boolean {
  return range.from <= range.to
}
