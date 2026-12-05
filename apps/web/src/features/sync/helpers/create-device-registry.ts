import { type DeviceSummary, toBusinessDate } from "@workspace/contracts"
import type { Clock, DeviceIdentityStore, SyncStatusStore } from "@/features/shared"
import {
  type ClaimDeviceResult,
  DEVICE_OUTCOME,
  type DeviceGateway,
  type RegisterDeviceResult,
} from "../types/gateways"
import type { DeviceStateStore } from "../types/stores"

export interface DeviceRegistryDependencies {
  store: DeviceStateStore
  gateway: DeviceGateway
  identity: DeviceIdentityStore
  status: SyncStatusStore
  clock: Clock
}

// This device's code and label: read from storage, registered once, reconciled online.
export function createDeviceRegistry({
  store,
  gateway,
  identity,
  status,
  clock,
}: DeviceRegistryDependencies) {
  return {
    async load(): Promise<void> {
      const device = await store.readDevice()
      if (device === null) {
        identity.getState().unregistered()
        return
      }
      identity.getState().registered(device.code, device.label)
    },

    async register(label: string): Promise<RegisterDeviceResult> {
      const result = await gateway.register(label)
      if (result.outcome === DEVICE_OUTCOME.registered) {
        await store.saveDevice({ ...result.device, label })
        identity.getState().registered(result.device.code, label)
      }
      return result
    },

    // The devices a browser that lost its storage can take back.
    async listActive(): Promise<DeviceSummary[]> {
      return (await gateway.list()).filter((device) => device.revokedAt === null)
    },

    // Takes back an active device's letter: the next folio is the server's last today + 1.
    async claim(deviceId: string): Promise<ClaimDeviceResult> {
      const result = await gateway.claim(deviceId)
      if (result.outcome === DEVICE_OUTCOME.claimed) {
        const { maxFolioSeqToday, ...device } = result.device
        await store.saveDevice(device)
        await store.raiseFolioCounter(toBusinessDate(clock.now()), maxFolioSeqToday)
        identity.getState().registered(device.code, device.label)
      }
      return result
    },

    // Ajustes renamed this device on the server; the shell footer and passkey names follow.
    async relabel(label: string): Promise<void> {
      const device = await store.relabelDevice(label)
      if (device !== null) {
        identity.getState().registered(device.code, device.label)
      }
    },

    // On an online start: never reuse a folio the server already has for today.
    async reconcile(): Promise<void> {
      const device = await store.readDevice()
      if (device === null) {
        return
      }
      const current = await gateway.current(device.id)
      if (current.outcome === DEVICE_OUTCOME.found) {
        await store.raiseFolioCounter(toBusinessDate(clock.now()), current.maxFolioSeqToday)
        return
      }
      if (current.outcome === DEVICE_OUTCOME.revoked) {
        status.getState().deviceRevoked()
      }
    },
  }
}

export type DeviceRegistry = ReturnType<typeof createDeviceRegistry>
