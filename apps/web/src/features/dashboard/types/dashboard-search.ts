import { businessDateSchema, isCalendarDate, reportPeriodSchema } from "@workspace/contracts"
import { z } from "zod"

// `/tablero?period=week&date=2026-11-16`. A bad or missing value falls back to the default
// (this week) instead of breaking a shared or bookmarked link.
export const dashboardSearchSchema = z.object({
  period: reportPeriodSchema.optional().catch(undefined),
  date: businessDateSchema.refine(isCalendarDate).optional().catch(undefined),
})

export type DashboardSearch = z.infer<typeof dashboardSearchSchema>
