import { describe, expect, it } from "vitest"
import { formatCentsAsDecimal } from "../money/money"

describe("formatCentsAsDecimal", () => {
  it.each([
    [0, "0.00"],
    [5, "0.05"],
    [50, "0.50"],
    [1500, "15.00"],
    [123456, "1234.56"],
    [100000000, "1000000.00"],
    [-5, "-0.05"],
    [-1250, "-12.50"],
  ])("formats %i cents as %s", (cents, expected) => {
    expect(formatCentsAsDecimal(cents)).toBe(expected)
  })

  it.each([12.5, Number.NaN, Number.POSITIVE_INFINITY])(
    "rejects %s as non-integer cents",
    (cents) => {
      expect(() => formatCentsAsDecimal(cents)).toThrow(RangeError)
    },
  )
})
