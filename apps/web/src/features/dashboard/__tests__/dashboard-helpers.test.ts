import { describe, expect, it } from "vitest"
import { fromCalendarDate, toCalendarDate } from "../helpers/calendar-date"
import {
  formatCount,
  formatSharePercent,
  formatSignedMxn,
  formatSignedPercent,
  formatWholeMxn,
} from "../helpers/format-figures"
import { productLabel } from "../helpers/product-label"
import { SUMMARY_VIEW, toSummaryView } from "../helpers/summary-view"
import { buildWeekSummary } from "./support/summary-fixtures"

// toSummaryView's second argument: is the device offline?
const ONLINE = false
const OFFLINE = true
const SAVED_AT = Date.parse("2026-11-20T18:00:00.000Z")

describe("figure formatting", () => {
  it.each([
    [14, "+14%"],
    [-5, "-5%"],
    [0, "0%"],
  ])("signs the change %i as %s", (pct, text) => {
    expect(formatSignedPercent(pct)).toBe(text)
  })

  it("formats shares, signed amounts, axis amounts and counts", () => {
    expect(formatSharePercent(55.1)).toBe("55.1%")
    expect(formatSharePercent(76)).toBe("76%")
    expect(formatSignedMxn(107_500)).toBe("+$1,075.00")
    expect(formatSignedMxn(-14_300)).toBe("-$143.00")
    expect(formatWholeMxn(260_000)).toBe("$2,600")
    expect(formatCount(1234)).toBe("1,234")
  })
})

describe("calendar dates", () => {
  it("round-trips a business date through the calendar's local Date", () => {
    expect(fromCalendarDate(toCalendarDate("2026-03-08"))).toBe("2026-03-08")
    expect(toCalendarDate("2026-11-20").getDate()).toBe(20)
  })
})

describe("productLabel", () => {
  it("joins the product and its variant unless they are the same", () => {
    expect(productLabel({ productName: "Banderilla", variantLabel: "Coreana · Queso" })).toBe(
      "Banderilla · Coreana · Queso",
    )
    expect(productLabel({ productName: "Refresco", variantLabel: "Refresco" })).toBe("Refresco")
  })
})

describe("toSummaryView", () => {
  const summary = buildWeekSummary()
  const idle = { dataUpdatedAt: SAVED_AT, isError: false, fetchStatus: "idle" } as const

  it("loads, then shows fresh numbers", () => {
    expect(toSummaryView({ ...idle, data: undefined, fetchStatus: "fetching" }, ONLINE)).toEqual({
      kind: SUMMARY_VIEW.loading,
    })
    expect(toSummaryView({ ...idle, data: summary }, ONLINE)).toEqual({
      kind: SUMMARY_VIEW.ready,
      summary,
      savedAt: null,
    })
  })

  it("keeps the saved copy, with its time, when offline or failing", () => {
    const saved = { kind: SUMMARY_VIEW.ready, summary, savedAt: SAVED_AT }

    expect(toSummaryView({ ...idle, data: summary, fetchStatus: "paused" }, ONLINE)).toEqual(saved)
    expect(toSummaryView({ ...idle, data: summary, isError: true }, ONLINE)).toEqual(saved)
    expect(toSummaryView({ ...idle, data: summary }, OFFLINE)).toEqual(saved)
  })

  it("has nothing to show offline or failing without a saved copy", () => {
    expect(toSummaryView({ ...idle, data: undefined, fetchStatus: "paused" }, ONLINE)).toEqual({
      kind: SUMMARY_VIEW.unavailable,
      offline: true,
    })
    expect(toSummaryView({ ...idle, data: undefined, isError: true }, ONLINE)).toEqual({
      kind: SUMMARY_VIEW.unavailable,
      offline: false,
    })
  })
})
