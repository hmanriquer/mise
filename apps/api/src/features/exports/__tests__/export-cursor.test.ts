import { describe, expect, it } from "vitest"
import { distinctOrderKeys, firstCursor, nextCursor } from "../helpers/export-cursor"

const PAGE_SIZE = 2

describe("firstCursor", () => {
  it("starts before every id of the first date", () => {
    expect(firstCursor({ from: "2026-11-01", to: "2026-11-30" })).toEqual({
      businessDate: "2026-11-01",
      id: "",
    })
  })
})

describe("nextCursor", () => {
  it("continues after the last key of a full page", () => {
    const keys = [
      { businessDate: "2026-11-01", id: "a" },
      { businessDate: "2026-11-02", id: "b" },
    ]

    expect(nextCursor(keys, PAGE_SIZE)).toEqual({ businessDate: "2026-11-02", id: "b" })
  })

  it("stops after a short or empty page", () => {
    expect(nextCursor([{ businessDate: "2026-11-01", id: "a" }], PAGE_SIZE)).toBeNull()
    expect(nextCursor([], PAGE_SIZE)).toBeNull()
  })
})

describe("distinctOrderKeys", () => {
  it("keeps one key per order, in line order", () => {
    const lines = [
      { orderId: "a", businessDate: "2026-11-01" },
      { orderId: "a", businessDate: "2026-11-01" },
      { orderId: "b", businessDate: "2026-11-02" },
    ]

    expect(distinctOrderKeys(lines)).toEqual([
      { businessDate: "2026-11-01", id: "a" },
      { businessDate: "2026-11-02", id: "b" },
    ])
  })
})
