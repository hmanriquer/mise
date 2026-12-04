import { describe, expect, it } from "vitest"
import { D1_MAX_BOUND_PARAMETERS } from "../constants/sync-settings"
import { chunkRows } from "../helpers/chunk-rows"

const ORDER_COLUMNS = 20

describe("chunkRows", () => {
  it("keeps every statement within D1's bound parameter limit", () => {
    const rows = Array.from({ length: 25 }, (_, index) => index)

    const chunks = chunkRows(rows, ORDER_COLUMNS)

    expect(chunks.map((chunk) => chunk.length)).toEqual([5, 5, 5, 5, 5])
    expect(chunks.every((chunk) => chunk.length * ORDER_COLUMNS <= D1_MAX_BOUND_PARAMETERS)).toBe(
      true,
    )
  })

  it("keeps the rows in order", () => {
    expect(chunkRows([1, 2, 3], 40)).toEqual([[1, 2], [3]])
  })

  it("returns no chunks for no rows", () => {
    expect(chunkRows([], ORDER_COLUMNS)).toEqual([])
  })
})
