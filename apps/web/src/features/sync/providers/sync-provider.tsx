import { createContext, useContext } from "react"
import type { NetworkStatusSource } from "@/features/shared"
import type { DeviceRegistry } from "../helpers/create-device-registry"
import type { Outbox } from "../helpers/create-outbox"
import type { SyncEngine } from "../helpers/create-sync-engine"

// Built once in the composition root (app/providers), with Dexie and Ky behind them.
export interface SyncDependencies {
  outbox: Outbox
  engine: SyncEngine
  devices: DeviceRegistry
  network: NetworkStatusSource
}

const SyncContext = createContext<SyncDependencies | null>(null)

export const SyncProvider = SyncContext

export function useSyncDependencies(): SyncDependencies {
  const dependencies = useContext(SyncContext)
  if (dependencies === null) {
    throw new Error("useSyncDependencies must be used inside SyncProvider")
  }
  return dependencies
}

// enqueueOrder / enqueueVoid / enqueueExpense, for checkout (#11), Pedidos and Gastos.
export function useOutbox(): Outbox {
  return useSyncDependencies().outbox
}
