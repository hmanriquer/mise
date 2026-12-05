import { describe, expect, it } from "vitest"
import { computePayloadHash, toCanonicalJson } from "../sync/payload-hash"

// SHA-256 of the canonical JSON `{"a":1,"b":[2,1],"c":{"x":null,"y":"ñ"}}`, from Node's own crypto.
const KNOWN_PAYLOAD = { c: { y: "ñ", x: null }, b: [2, 1], a: 1 }
const KNOWN_DIGEST = "4de2e7ea8b28c63b7de9f9845bf12907a237deb9140547c49bef267cdc483985"

describe("toCanonicalJson", () => {
  it("sorts keys recursively and writes no whitespace", () => {
    expect(toCanonicalJson(KNOWN_PAYLOAD)).toBe('{"a":1,"b":[2,1],"c":{"x":null,"y":"ñ"}}')
  })

  it("keeps array order", () => {
    expect(toCanonicalJson([{ b: 1, a: 2 }, 3])).toBe('[{"a":2,"b":1},3]')
  })

  it("drops undefined properties like JSON does", () => {
    expect(toCanonicalJson({ a: undefined, b: 1 })).toBe('{"b":1}')
  })

  it("sorts number-like keys as text, not as array indexes", () => {
    expect(toCanonicalJson({ 10: "x", 2: "y" })).toBe('{"10":"x","2":"y"}')
  })
})

describe("computePayloadHash", () => {
  it("returns the SHA-256 hex digest of the canonical JSON", async () => {
    expect(await computePayloadHash(KNOWN_PAYLOAD)).toBe(KNOWN_DIGEST)
  })

  it("does not depend on key order", async () => {
    const reordered = { a: 1, b: [2, 1], c: { x: null, y: "ñ" } }

    expect(await computePayloadHash(reordered)).toBe(await computePayloadHash(KNOWN_PAYLOAD))
  })

  it("leaves the payloadHash field itself out", async () => {
    const withHash = { ...KNOWN_PAYLOAD, payloadHash: "anything" }

    expect(await computePayloadHash(withHash)).toBe(KNOWN_DIGEST)
  })

  it("changes when a nested array changes order", async () => {
    const swapped = { ...KNOWN_PAYLOAD, b: [1, 2] }

    expect(await computePayloadHash(swapped)).not.toBe(KNOWN_DIGEST)
  })
})
