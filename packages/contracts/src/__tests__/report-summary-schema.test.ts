import { describe, expect, it } from "vitest"
import { REPORT_PERIOD } from "../reports/report-period"
import { reportChangesSchema, reportSummaryQuerySchema } from "../reports/report-summary-schema"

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

describe("reportChangesSchema", () => {
  const UNCHANGED = { delta: 0, pct: 0 }
  const EVERY_KPI = {
    salesCents: { delta: 107_500, pct: 14 },
    expensesCents: { delta: -14_300, pct: -5 },
    estimatedCostCents: UNCHANGED,
    estimatedMarginCents: { delta: null, pct: null },
    cashFlowCents: { delta: 92_000, pct: null },
    orderCount: UNCHANGED,
    averageTicketCents: UNCHANGED,
  }

  it("accepts one change per KPI, with nulls where there is nothing to compare", () => {
    expect(reportChangesSchema.parse(EVERY_KPI)).toEqual(EVERY_KPI)
  })

  it("rejects a missing KPI or a fractional percent", () => {
    const { orderCount: _missing, ...withoutOrders } = EVERY_KPI

    expect(reportChangesSchema.safeParse(withoutOrders).success).toBe(false)
    expect(
      reportChangesSchema.safeParse({ ...EVERY_KPI, salesCents: { delta: 1, pct: 14.5 } }).success,
    ).toBe(false)
  })
})
