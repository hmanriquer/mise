import { toCents } from "@workspace/contracts"
import { describe, expect, it } from "vitest"
import { CASH_STATE, cashChange, parseReceivedCents } from "../helpers/cash-change"

describe("parseReceivedCents", () => {
  it.each([
    ["100", toCents(100)],
    ["100.00", toCents(100)],
    ["85.5", toCents(85.5)],
    ["0.10", toCents(0.1)],
    [" 200 ", toCents(200)],
    ["100.", toCents(100)],
  ])("reads %j as integer centavos", (text, cents) => {
    expect(parseReceivedCents(text)).toBe(cents)
  })

  it.each(["", "abc", "-5", "1.234", "1,5", "1e3", "9999999"])("rejects %j", (text) => {
    expect(parseReceivedCents(text)).toBeNull()
  })
})

describe("cashChange", () => {
  it("gives $15.00 change for $100 received on an $85 total", () => {
    expect(cashChange(toCents(100), toCents(85))).toEqual({
      state: CASH_STATE.covered,
      changeCents: toCents(15),
    })
  })

  it("gives no change for the exact amount", () => {
    expect(cashChange(toCents(85), toCents(85))).toEqual({
      state: CASH_STATE.covered,
      changeCents: 0,
    })
  })

  it("is short by $5.00 when $80 is received for $85", () => {
    expect(cashChange(toCents(80), toCents(85))).toEqual({
      state: CASH_STATE.short,
      missingCents: toCents(5),
    })
  })

  it("is short by the whole total when nothing readable was received", () => {
    expect(cashChange(null, toCents(85))).toEqual({
      state: CASH_STATE.short,
      missingCents: toCents(85),
    })
  })
})
