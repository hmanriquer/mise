import { describe, expect, it } from "vitest"
import {
  datesInRange,
  isCalendarDate,
  nextPeriodRange,
  periodRange,
  previousPeriodRange,
  REPORT_PERIOD,
} from "../reports/report-period"

describe("periodRange", () => {
  it("is the date itself for a day", () => {
    expect(periodRange(REPORT_PERIOD.day, "2026-11-18")).toEqual({
      from: "2026-11-18",
      to: "2026-11-18",
    })
  })

  it("runs Monday to Sunday for the week of 2026-11-18", () => {
    expect(periodRange(REPORT_PERIOD.week, "2026-11-18")).toEqual({
      from: "2026-11-16",
      to: "2026-11-22",
    })
  })

  it.each(["2026-11-16", "2026-11-22"])("keeps %s in its own week", (date) => {
    expect(periodRange(REPORT_PERIOD.week, date)).toEqual({ from: "2026-11-16", to: "2026-11-22" })
  })

  it("crosses a month and a year when the week does", () => {
    expect(periodRange(REPORT_PERIOD.week, "2027-01-01")).toEqual({
      from: "2026-12-28",
      to: "2027-01-03",
    })
  })

  it.each([
    ["2026-11-18", "2026-11-01", "2026-11-30"],
    ["2026-12-31", "2026-12-01", "2026-12-31"],
    ["2026-02-10", "2026-02-01", "2026-02-28"],
    ["2028-02-10", "2028-02-01", "2028-02-29"],
  ])("covers the whole month of %s", (date, from, to) => {
    expect(periodRange(REPORT_PERIOD.month, date)).toEqual({ from, to })
  })
})

describe("previousPeriodRange", () => {
  it("is the day before", () => {
    expect(previousPeriodRange(REPORT_PERIOD.day, "2026-03-01")).toEqual({
      from: "2026-02-28",
      to: "2026-02-28",
    })
  })

  it("is the week before", () => {
    expect(previousPeriodRange(REPORT_PERIOD.week, "2026-11-18")).toEqual({
      from: "2026-11-09",
      to: "2026-11-15",
    })
  })

  it("is the whole previous month, even when it is shorter", () => {
    expect(previousPeriodRange(REPORT_PERIOD.month, "2028-03-31")).toEqual({
      from: "2028-02-01",
      to: "2028-02-29",
    })
  })

  it("crosses the year back", () => {
    expect(previousPeriodRange(REPORT_PERIOD.month, "2027-01-15")).toEqual({
      from: "2026-12-01",
      to: "2026-12-31",
    })
  })
})

describe("nextPeriodRange", () => {
  it("is the week after", () => {
    expect(nextPeriodRange(REPORT_PERIOD.week, "2026-11-18")).toEqual({
      from: "2026-11-23",
      to: "2026-11-29",
    })
  })

  it("is the whole next month", () => {
    expect(nextPeriodRange(REPORT_PERIOD.month, "2026-01-31")).toEqual({
      from: "2026-02-01",
      to: "2026-02-28",
    })
  })
})

describe("datesInRange", () => {
  it("lists every date from start to end, inclusive", () => {
    expect(datesInRange({ from: "2026-02-27", to: "2026-03-02" })).toEqual([
      "2026-02-27",
      "2026-02-28",
      "2026-03-01",
      "2026-03-02",
    ])
  })

  it("lists one date for a day", () => {
    expect(datesInRange({ from: "2026-11-20", to: "2026-11-20" })).toEqual(["2026-11-20"])
  })

  it("lists 29 dates for February of a leap year", () => {
    expect(datesInRange(periodRange(REPORT_PERIOD.month, "2028-02-01"))).toHaveLength(29)
  })
})

describe("isCalendarDate", () => {
  it.each(["2026-11-20", "2028-02-29"])("accepts %s", (value) => {
    expect(isCalendarDate(value)).toBe(true)
  })

  it.each(["2026-02-29", "2026-13-01", "2026-11-31", "2026-11-00", "2026-11-2"])(
    "rejects %s",
    (value) => {
      expect(isCalendarDate(value)).toBe(false)
    },
  )
})
