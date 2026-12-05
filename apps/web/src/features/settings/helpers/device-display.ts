import { type DeviceSummary, toBusinessDate } from "@workspace/contracts"
import {
  DEVICE_PHASE,
  type DeviceIdentity,
  formatCalendarDate,
  formatClockTime,
} from "@/features/shared"
import { SETTINGS_COPY } from "../constants/copy"

const COPY = SETTINGS_COPY.devices

export function thisDeviceCodeOf(identity: DeviceIdentity): string | null {
  return identity.phase === DEVICE_PHASE.registered ? identity.code : null
}

// Codes are unique only among active devices: a revoked device's letter can be reused.
export function isThisDevice(device: DeviceSummary, thisDeviceCode: string | null): boolean {
  return device.revokedAt === null && device.code === thisDeviceCode
}

// "Hoy, 21:16", or "12 de noviembre de 2026, 21:16" for an earlier business day.
export function formatLastSeen(lastSeenAt: number, nowMs: number): string {
  const time = formatClockTime(lastSeenAt)
  if (toBusinessDate(lastSeenAt) === toBusinessDate(nowMs)) {
    return COPY.today(time)
  }
  return COPY.onDate(formatCalendarDate(lastSeenAt), time)
}

// The line under each device in the list.
export function describeDeviceStatus(device: DeviceSummary, nowMs: number): string {
  if (device.revokedAt !== null) {
    return COPY.revokedOn(formatCalendarDate(device.revokedAt))
  }
  if (device.lastSeenAt === null) {
    return COPY.neverSeen
  }
  return COPY.lastSeenShort(formatLastSeen(device.lastSeenAt, nowMs))
}
