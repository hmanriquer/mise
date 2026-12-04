import { describe, expect, it } from "vitest"
import { EDIT_OUTCOME } from "../constants/catalog-edit"
import { missedUpdate, toEditTime } from "../helpers/edit-results"

const NOW = 1_764_000_000_000

describe("toEditTime", () => {
  it("uses the clock when it is past every earlier edit", () => {
    expect(toEditTime(NOW, NOW - 5)).toBe(NOW)
  })

  it("steps past an earlier edit in the same millisecond, so the catalog ETag moves", () => {
    expect(toEditTime(NOW, NOW)).toBe(NOW + 1)
  })

  it("steps past an earlier edit stamped ahead of a lagging clock", () => {
    expect(toEditTime(NOW, NOW + 60_000)).toBe(NOW + 60_001)
  })
})

describe("missedUpdate", () => {
  it("is not found when the row is gone or archived", () => {
    expect(missedUpdate("bebidas", undefined)).toEqual({ outcome: EDIT_OUTCOME.notFound })
  })

  it("is stale when the row is there at another version", () => {
    expect(missedUpdate("bebidas", 2)).toEqual({
      outcome: EDIT_OUTCOME.stale,
      staleIds: ["bebidas"],
    })
  })
})
