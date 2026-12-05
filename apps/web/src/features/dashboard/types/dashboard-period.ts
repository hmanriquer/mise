import type { DateRange } from "@workspace/contracts"

// The period on screen, e.g. the week of 16 to 22 November and its heading.
export interface DashboardPeriod {
  range: DateRange
  label: string
}
