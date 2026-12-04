import type { ReportTotals } from "@workspace/contracts"
import { describe, expect, it } from "vitest"
import { changeBetween, compareTotals } from "../helpers/report-changes"

describe("changeBetween", () => {
  it.each([
    [875_000, 767_500, { delta: 107_500, pct: 14 }],
    [272_000, 286_300, { delta: -14_300, pct: -5 }],
    [500, 500, { delta: 0, pct: 0 }],
    // A negative flow that improves is a positive change.
    [-1000, -4000, { delta: 3000, pct: 75 }],
  ])("from %i to %i is %o", (current, previous, expected) => {
    expect(changeBetween(current, previous)).toEqual(expected)
  })

  it("has a delta but no percent when the previous value is 0", () => {
    expect(changeBetween(6000, 0)).toEqual({ delta: 6000, pct: null })
  })

  it("has no change when either value is unknown", () => {
    expect(changeBetween(null, 7500)).toEqual({ delta: null, pct: null })
    expect(changeBetween(7500, null)).toEqual({ delta: null, pct: null })
  })
})

describe("compareTotals", () => {
  it("compares every KPI against the previous period", () => {
    const current: ReportTotals = {
      salesCents: 15_500,
      expensesCents: 27_200,
      estimatedCostCents: 5000,
      estimatedMarginCents: 7500,
      cashFlowCents: -11_700,
      orderCount: 3,
      averageTicketCents: 5167,
    }
    const previous: ReportTotals = {
      salesCents: 6000,
      expensesCents: 5000,
      estimatedCostCents: 0,
      estimatedMarginCents: null,
      cashFlowCents: 1000,
      orderCount: 1,
      averageTicketCents: 6000,
    }

    expect(compareTotals(current, previous)).toEqual({
      salesCents: { delta: 9500, pct: 158 },
      expensesCents: { delta: 22_200, pct: 444 },
      estimatedCostCents: { delta: 5000, pct: null },
      estimatedMarginCents: { delta: null, pct: null },
      cashFlowCents: { delta: -12_700, pct: -1270 },
      orderCount: { delta: 2, pct: 200 },
      averageTicketCents: { delta: -833, pct: -14 },
    })
  })
})
