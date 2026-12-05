import { createStore } from "zustand/vanilla"
import { deviceRegistered, INITIAL_DEVICE_IDENTITY } from "../helpers/device-identity"
import type { DeviceIdentity } from "../types/device-identity"

export interface DeviceIdentityState {
  identity: DeviceIdentity
  registered: (code: string, label: string) => void
}

export function createDeviceIdentityStore(initial: DeviceIdentity = INITIAL_DEVICE_IDENTITY) {
  return createStore<DeviceIdentityState>()((set) => ({
    identity: initial,
    registered: (code, label) => set({ identity: deviceRegistered(code, label) }),
  }))
}

export type DeviceIdentityStore = ReturnType<typeof createDeviceIdentityStore>
