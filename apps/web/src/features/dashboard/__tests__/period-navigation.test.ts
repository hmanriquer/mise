import { REPORT_PERIOD } from "@workspace/contracts"
import { describe, expect, it } from "vitest"
import { formatDayTick, formatPeriodLabel, formatSavedAt } from "../helpers/format-period-label"
import {
  canGoForward,
  hasUpcomingDays,
  resolvePeriodView,
  searchForDate,
  searchForNext,
  searchForPeriod,
  searchForPrevious,
} from "../helpers/period-navigation"
import { dashboardSearchSchema } from "../types/dashboard-search"

const TODAY = "2026-11-20"
const THIS_WEEK = resolvePeriodView({}, TODAY)

describe("resolvePeriodView", () => {
  it("defaults to the week that contains today", () => {
    expect(THIS_WEEK).toEqual({
      period: REPORT_PERIOD.week,
      anchor: TODAY,
      range: { from: "2026-11-16", to: "2026-11-22" },
    })
  })

  it("follows the period and date of the URL", () => {
    const view = resolvePeriodView({ period: REPORT_PERIOD.month, date: "2026-10-05" }, TODAY)

    expect(view.range).toEqual({ from: "2026-10-01", to: "2026-10-31" })
  })
})

describe("dashboardSearchSchema", () => {
  it("drops values a hand-edited link can break instead of failing", () => {
    expect(dashboardSearchSchema.parse({ period: "year", date: "2026-02-30" })).toEqual({})
  })
})

describe("period navigation", () => {
  it("goes back one period to its first day", () => {
    expect(searchForPrevious(THIS_WEEK, TODAY)).toEqual({ period: "week", date: "2026-11-09" })
  })

  it("comes forward to today inside the current period", () => {
    const lastWeek = resolvePeriodView(searchForPrevious(THIS_WEEK, TODAY), TODAY)

    expect(searchForNext(lastWeek, TODAY)).toEqual({ period: "week", date: TODAY })
  })

  it("keeps the anchor day when switching period or jumps to a picked date", () => {
    expect(searchForPeriod(THIS_WEEK, REPORT_PERIOD.day)).toEqual({ period: "day", date: TODAY })
    expect(searchForDate(THIS_WEEK, "2026-08-03")).toEqual({ period: "week", date: "2026-08-03" })
  })

  it("stops at the current period and marks the days still to come", () => {
    const lastWeek = resolvePeriodView({ date: "2026-11-11" }, TODAY)

    expect(canGoForward(THIS_WEEK, TODAY)).toBe(false)
    expect(hasUpcomingDays(THIS_WEEK, TODAY)).toBe(true)
    expect(canGoForward(lastWeek, TODAY)).toBe(true)
    expect(hasUpcomingDays(lastWeek, TODAY)).toBe(false)
  })
})

describe("formatPeriodLabel", () => {
  it.each([
    [REPORT_PERIOD.week, "2026-11-18", "Semana del 16 al 22 de noviembre"],
    [REPORT_PERIOD.week, "2026-12-01", "Semana del 30 de noviembre al 6 de diciembre"],
    [REPORT_PERIOD.week, "2025-12-31", "Semana del 29 de diciembre de 2025 al 4 de enero de 2026"],
    [REPORT_PERIOD.week, "2025-11-18", "Semana del 17 al 23 de noviembre de 2025"],
    [REPORT_PERIOD.day, "2026-11-20", "Viernes 20 de noviembre"],
    [REPORT_PERIOD.month, "2026-11-20", "Noviembre de 2026"],
  ])("labels the %s of %s as %s", (period, date, label) => {
    const { range } = resolvePeriodView({ period, date }, TODAY)

    expect(formatPeriodLabel(period, range, TODAY)).toBe(label)
  })
})

describe("formatDayTick", () => {
  it.each([
    ["2026-11-16", "Lun 16"],
    ["2026-11-18", "Mié 18"],
    ["2026-11-22", "Dom 22"],
  ])("labels %s as %s", (date, tick) => {
    expect(formatDayTick(date)).toBe(tick)
  })
})

describe("formatSavedAt", () => {
  it("says when the saved numbers were loaded, in Mexico City time", () => {
    // 03:14 UTC on the 21st is still Friday the 20th at 21:14 in Mexico City.
    expect(formatSavedAt(Date.parse("2026-11-21T03:14:00.000Z"), TODAY)).toBe(
      "20 de noviembre a las 21:14",
    )
  })
})
