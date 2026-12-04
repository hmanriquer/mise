import { describe, expect, it } from "vitest"
import { REPORT_PERIOD } from "../reports/report-period"
import { reportSummaryQuerySchema } from "../reports/report-summary-schema"

describe("reportSummaryQuerySchema", () => {
  it.each(Object.values(REPORT_PERIOD))("accepts the %s period", (period) => {
    expect(reportSummaryQuerySchema.parse({ period, date: "2026-11-18" })).toEqual({
      period,
      date: "2026-11-18",
    })
  })

  it.each([
    { period: "year", date: "2026-11-18" },
    { period: REPORT_PERIOD.week, date: "2026-02-30" },
    { period: REPORT_PERIOD.week, date: "18/11/2026" },
    { period: REPORT_PERIOD.week },
    { date: "2026-11-18" },
  ])("rejects %o", (query) => {
    expect(reportSummaryQuerySchema.safeParse(query).success).toBe(false)
  })
})
