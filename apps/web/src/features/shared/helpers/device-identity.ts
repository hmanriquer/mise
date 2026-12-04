import { SHARED_COPY } from "../constants/copy"
import { DEVICE_PHASE, type DeviceIdentity } from "../types/device-identity"

export const INITIAL_DEVICE_IDENTITY: DeviceIdentity = { phase: DEVICE_PHASE.loading }

export function deviceRegistered(code: string, label: string): DeviceIdentity {
  return { phase: DEVICE_PHASE.registered, code, label }
}

export function deviceUnregistered(): DeviceIdentity {
  return { phase: DEVICE_PHASE.unregistered }
}

// The same name labels the shell footer and the passkey this device registers.
export function describeDevice(identity: DeviceIdentity): string {
  if (identity.phase === DEVICE_PHASE.loading) {
    return SHARED_COPY.device.loading
  }
  if (identity.phase === DEVICE_PHASE.unregistered) {
    return SHARED_COPY.device.unregistered
  }
  return SHARED_COPY.device.registered(identity.code, identity.label)
}
