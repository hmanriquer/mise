import { describe, expect, it } from "vitest"
import { DEVICE_CODES } from "../constants/device-settings"
import { nextFreeDeviceCode } from "../helpers/next-free-device-code"

describe("nextFreeDeviceCode", () => {
  it("starts at A", () => {
    expect(nextFreeDeviceCode([])).toBe("A")
  })

  it("fills the first gap a revoked device left", () => {
    expect(nextFreeDeviceCode(["A", "C"])).toBe("B")
  })

  it("returns null once every letter is taken", () => {
    expect(nextFreeDeviceCode(DEVICE_CODES)).toBeNull()
  })
})
