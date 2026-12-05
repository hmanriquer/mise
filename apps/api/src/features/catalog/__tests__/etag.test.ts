import { describe, expect, it } from "vitest"
import { matchesIfNoneMatch, toStrongEtag } from "../helpers/etag"

const ETAG = toStrongEtag("abc")

describe("toStrongEtag", () => {
  it("quotes the version", () => {
    expect(ETAG).toBe('"abc"')
  })
})

describe("matchesIfNoneMatch", () => {
  it.each([['"abc"'], ['W/"abc"'], ['"old", "abc"'], ["*"]])("matches %s", (ifNoneMatch) => {
    expect(matchesIfNoneMatch(ifNoneMatch, ETAG)).toBe(true)
  })

  it.each([['"old"'], ["abc"], [""]])("does not match %s", (ifNoneMatch) => {
    expect(matchesIfNoneMatch(ifNoneMatch, ETAG)).toBe(false)
  })
})
