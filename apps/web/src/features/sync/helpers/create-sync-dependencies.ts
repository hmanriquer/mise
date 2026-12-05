import type { Dexie } from "dexie"
import type { KyInstance } from "ky"
import type { Clock, DeviceStatusStores, NetworkStatusSource } from "@/features/shared"
import type { SyncDependencies } from "../providers/sync-provider"
import type { LocalOrderStore } from "../types/stores"
import type { FocusSource } from "../types/triggers"
import type { RandomSource } from "./backoff"
import { timerScheduler } from "./browser-triggers"
import { createApiDeviceGateway } from "./create-api-device-gateway"
import { createApiSyncGateway } from "./create-api-sync-gateway"
import { createDeviceRegistry } from "./create-device-registry"
import { createDexieDeviceStateStore } from "./create-dexie-device-state-store"
import { createDexieLocalOrderStore } from "./create-dexie-local-order-store"
import { createDexieOutboxStore } from "./create-dexie-outbox-store"
import { createLocalTicketSource, type LocalTicketSource } from "./create-local-ticket-source"
import { createOutbox } from "./create-outbox"
import { createSyncEngine } from "./create-sync-engine"
import { defineMiseDatabase, type MiseDatabase } from "./mise-database"
import { uuidV7Generator } from "./uuid-v7-generator"

export interface SyncWiring {
  dexie: Dexie
  api: KyInstance
  stores: DeviceStatusStores
  network: NetworkStatusSource
  focus: FocusSource
  clock: Clock
  random: RandomSource
  // An enqueue or a settled sync changed local data: refresh what shows it.
  onLocalDataChanged: () => void
}

export interface SyncFeatureDependencies {
  sync: SyncDependencies
  localTickets: LocalTicketSource
  // This device's sales by business date, for Pedidos (#13).
  localOrders: LocalOrderStore
  database: MiseDatabase
}

// Wires the offline layer from the composition root's concrete pieces.
export function createSyncDependencies(wiring: SyncWiring): SyncFeatureDependencies {
  const { api, stores, network, clock, onLocalDataChanged } = wiring
  const database = defineMiseDatabase(wiring.dexie)
  const outboxStore = createDexieOutboxStore(database)
  const deviceState = createDexieDeviceStateStore(database)
  const engine = createSyncEngine({
    outbox: outboxStore,
    gateway: createApiSyncGateway(api),
    status: stores.sync,
    network,
    focus: wiring.focus,
    scheduler: timerScheduler,
    random: wiring.random,
    onSettled: onLocalDataChanged,
  })
  const outbox = createOutbox({
    store: outboxStore,
    device: deviceState,
    clock,
    ids: uuidV7Generator,
    onEnqueued: () => {
      onLocalDataChanged()
      void engine.syncNow()
    },
  })
  const devices = createDeviceRegistry({
    store: deviceState,
    gateway: createApiDeviceGateway(api),
    identity: stores.device,
    status: stores.sync,
    clock,
  })
  const localOrders = createDexieLocalOrderStore(database)
  const localTickets = createLocalTicketSource({ localOrders, clock })
  return { sync: { outbox, engine, devices, network }, localTickets, localOrders, database }
}
