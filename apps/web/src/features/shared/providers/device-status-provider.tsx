import { createContext, type ReactNode, useContext, useEffect } from "react"
import { useStore } from "zustand"
import {
  createDeviceIdentityStore,
  type DeviceIdentityStore,
} from "../stores/device-identity-store"
import { createPrinterStatusStore, type PrinterStatusStore } from "../stores/printer-status-store"
import { createSyncStatusStore, type SyncStatusStore } from "../stores/sync-status-store"
import type { NetworkStatusSource } from "../types/network-status"

export interface DeviceStatusStores {
  sync: SyncStatusStore
  printer: PrinterStatusStore
  device: DeviceIdentityStore
}

export function createDeviceStatusStores(): DeviceStatusStores {
  return {
    sync: createSyncStatusStore(),
    printer: createPrinterStatusStore(),
    device: createDeviceIdentityStore(),
  }
}

const DeviceStatusContext = createContext<DeviceStatusStores | null>(null)

interface DeviceStatusProviderProps {
  stores: DeviceStatusStores
  network: NetworkStatusSource
  children: ReactNode
}

export function DeviceStatusProvider({ stores, network, children }: DeviceStatusProviderProps) {
  useEffect(() => {
    const applyNetworkStatus = (online: boolean) => {
      const sync = stores.sync.getState()
      if (online) {
        sync.wentOnline()
        return
      }
      sync.wentOffline()
    }
    applyNetworkStatus(network.isOnline())
    return network.subscribe(applyNetworkStatus)
  }, [stores, network])

  return <DeviceStatusContext value={stores}>{children}</DeviceStatusContext>
}

export function useDeviceStatusStores(): DeviceStatusStores {
  const stores = useContext(DeviceStatusContext)
  if (stores === null) {
    throw new Error("useDeviceStatusStores must be used inside DeviceStatusProvider")
  }
  return stores
}

export function useSyncStatus() {
  return useStore(useDeviceStatusStores().sync, (state) => state.status)
}

export function usePrinterStatus() {
  return useStore(useDeviceStatusStores().printer, (state) => state.status)
}

export function useDeviceIdentity() {
  return useStore(useDeviceStatusStores().device, (state) => state.identity)
}
