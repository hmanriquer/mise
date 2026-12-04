import { DEVICE_CODES } from "../constants/device-settings"

// The first letter no active device holds; null once all 26 are taken.
export function nextFreeDeviceCode(takenCodes: readonly string[]): string | null {
  const taken = new Set(takenCodes)
  return DEVICE_CODES.find((code) => !taken.has(code)) ?? null
}
