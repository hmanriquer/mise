import { describe, expect, it } from "vitest"
import { toSpreadsheetText } from "../helpers/spreadsheet-text"

describe("toSpreadsheetText", () => {
  it.each([
    ['=HYPERLINK("http://x")', '\'=HYPERLINK("http://x")'],
    ["+52 55 1234", "'+52 55 1234"],
    ["-1", "'-1"],
    ["@SUM(A1)", "'@SUM(A1)"],
    ["\tTab", "'\tTab"],
    ["\rRetorno", "'\rRetorno"],
  ])("neutralises %j so Excel shows it as text", (value, expected) => {
    expect(toSpreadsheetText(value)).toBe(expected)
  })

  it.each([["Juan Pérez"], ["Coreana · Queso"], [""], ["A-042"]])("keeps %j as typed", (value) => {
    expect(toSpreadsheetText(value)).toBe(value)
  })
})
