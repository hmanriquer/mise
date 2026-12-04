import { describe, expect, it } from "vitest"
import { createUuidV7, isUuidV7 } from "../ids/uuid-v7"

const NOW_MS = Date.parse("2026-11-20T21:14:00.000Z")
const ZERO_RANDOM = new Uint8Array(10)
const FULL_RANDOM = new Uint8Array(10).fill(0xff)

describe("createUuidV7", () => {
  it("puts the epoch ms in the first 48 bits", () => {
    const id = createUuidV7(NOW_MS, ZERO_RANDOM)

    const timestampHex = id.replaceAll("-", "").slice(0, 12)
    expect(Number.parseInt(timestampHex, 16)).toBe(NOW_MS)
  })

  it("sets the version and variant bits whatever the random bytes are", () => {
    expect(createUuidV7(NOW_MS, ZERO_RANDOM)).toBe("01a1facf-1dc0-7000-8000-000000000000")
    expect(createUuidV7(NOW_MS, FULL_RANDOM)).toBe("01a1facf-1dc0-7fff-bfff-ffffffffffff")
  })

  it("sorts by creation time", () => {
    const earlier = createUuidV7(NOW_MS, FULL_RANDOM)
    const later = createUuidV7(NOW_MS + 1, ZERO_RANDOM)

    expect(earlier < later).toBe(true)
  })

  it("uses fresh random bytes by default", () => {
    expect(createUuidV7(NOW_MS)).not.toBe(createUuidV7(NOW_MS))
  })

  it("rejects a time outside 48 bits", () => {
    expect(() => createUuidV7(-1)).toThrow(RangeError)
    expect(() => createUuidV7(2 ** 48)).toThrow(RangeError)
  })
})

describe("isUuidV7", () => {
  it("accepts what createUuidV7 makes", () => {
    expect(isUuidV7(createUuidV7(NOW_MS))).toBe(true)
  })

  it.each([
    "6f1c2a8e-3b1d-4c5e-9f00-1a2b3c4d5e6f",
    "01a1facf-1dc0-7000-c000-000000000000",
    "not-a-uuid",
  ])("rejects %s", (value) => {
    expect(isUuidV7(value)).toBe(false)
  })
})
