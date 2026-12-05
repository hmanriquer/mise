import type { EnumValue } from "@workspace/contracts"

export const DEVICE_PHASE = {
  unregistered: "unregistered",
  registered: "registered",
} as const

export type DevicePhase = EnumValue<typeof DEVICE_PHASE>

// Device registration (#9) fills this in: one letter A to Z plus the owner's label.
export type DeviceIdentity =
  | { phase: typeof DEVICE_PHASE.unregistered }
  | { phase: typeof DEVICE_PHASE.registered; code: string; label: string }
