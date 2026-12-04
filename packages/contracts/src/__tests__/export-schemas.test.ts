import { describe, expect, it } from "vitest"
import {
  EXPORT_MAX_RANGE_DAYS,
  exportRangeQuerySchema,
  isWithinExportLimit,
} from "../exports/export-schemas"
import { countDaysInRange } from "../reports/report-period"

describe("countDaysInRange", () => {
  it.each([
    ["2026-11-20", "2026-11-20", 1],
    ["2026-11-01", "2026-11-30", 30],
    ["2026-01-01", "2026-12-31", 365],
    ["2028-01-01", "2028-12-31", 366],
  ])("counts %s to %s as %i days", (from, to, days) => {
    expect(countDaysInRange({ from, to })).toBe(days)
  })
})

describe("isWithinExportLimit", () => {
  it(`accepts ${EXPORT_MAX_RANGE_DAYS} days, a leap year`, () => {
    expect(isWithinExportLimit({ from: "2028-01-01", to: "2028-12-31" })).toBe(true)
  })

  it("refuses one day more", () => {
    expect(isWithinExportLimit({ from: "2028-01-01", to: "2029-01-01" })).toBe(false)
  })
})

describe("exportRangeQuerySchema", () => {
  it("accepts a range in order", () => {
    const parsed = exportRangeQuerySchema.safeParse({ from: "2026-11-01", to: "2026-11-30" })

    expect(parsed.success).toBe(true)
  })

  it.each([
    ["a reversed range", { from: "2026-11-30", to: "2026-11-01" }],
    ["an impossible date", { from: "2026-02-30", to: "2026-03-01" }],
    ["a missing end", { from: "2026-11-01" }],
    ["a timestamp", { from: "2026-11-01T00:00", to: "2026-11-30" }],
  ])("rejects %s", (_, query) => {
    expect(exportRangeQuerySchema.safeParse(query).success).toBe(false)
  })
})
