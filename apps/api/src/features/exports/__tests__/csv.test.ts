import { describe, expect, it } from "vitest"
import { toCsvField, toCsvRecord } from "../helpers/csv"
import { parseCsv } from "./support/read-csv"

describe("toCsvField", () => {
  it.each([
    ["Banderilla", "Banderilla"],
    ["Coreana · Queso con piña", "Coreana · Queso con piña"],
    ["", ""],
  ])("leaves %j unquoted", (value, expected) => {
    expect(toCsvField(value)).toBe(expected)
  })

  it.each([
    ["Pérez, Juan", '"Pérez, Juan"'],
    ['La "Reina"', '"La ""Reina"""'],
    ["sin cebolla\ncon chile", '"sin cebolla\ncon chile"'],
    ["línea\r\nnueva", '"línea\r\nnueva"'],
  ])("quotes %j", (value, expected) => {
    expect(toCsvField(value)).toBe(expected)
  })
})

describe("toCsvRecord", () => {
  it("joins fields with commas and ends with CRLF", () => {
    expect(toCsvRecord(["A-001", "55.00", "Pérez, Juan"])).toBe('A-001,55.00,"Pérez, Juan"\r\n')
  })

  it("round-trips every awkward value through an RFC 4180 reader", () => {
    const values = ['Dijo "hola"', "a,b", "dos\nlíneas", "Ñandú", ""]

    expect(parseCsv(toCsvRecord(values) + toCsvRecord(values))).toEqual([values, values])
  })
})
