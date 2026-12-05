import { describe, expect, it } from "vitest"
import { formatFolio } from "../devices/folio"

describe("formatFolio", () => {
  it.each([
    ["A", 42, "A-042"],
    ["B", 1, "B-001"],
    ["Z", 999, "Z-999"],
    ["A", 1000, "A-1000"],
  ])("formats %s and %i as %s", (code, seq, folio) => {
    expect(formatFolio(code, seq)).toBe(folio)
  })
})
