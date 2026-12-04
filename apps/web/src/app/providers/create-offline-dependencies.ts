import type { QueryClient } from "@tanstack/react-query"
import { Dexie } from "dexie"
import type { KyInstance } from "ky"
import {
  type CatalogDependencies,
  catalogSnapshotSchema,
  createApiCatalogGateway,
} from "@/features/catalog"
import { DASHBOARD_QUERY_KEYS } from "@/features/dashboard"
import { EXPENSES_QUERY_KEYS } from "@/features/expenses"
import { HOME_QUERY_KEYS } from "@/features/home"
import { ORDERS_QUERY_KEYS } from "@/features/orders"
import { type PrinterConfigStore, printerConfigSchema } from "@/features/printing"
import { type DeviceStatusStores, type NetworkStatusSource, systemClock } from "@/features/shared"
import {
  createBrowserFocusSource,
  createDexieRecordStore,
  createSyncDependencies,
  type LocalOrderStore,
  type LocalTicketSource,
  MISE_DATABASE_NAME,
  SINGLE_RECORD_KEY,
  type SyncDependencies,
} from "@/features/sync"

interface OfflineWiring {
  target: Window
  api: KyInstance
  queryClient: QueryClient
  stores: DeviceStatusStores
  network: NetworkStatusSource
}

export interface OfflineDependencies {
  sync: SyncDependencies
  catalog: CatalogDependencies
  localTickets: LocalTicketSource
  localOrders: LocalOrderStore
  printerConfig: PrinterConfigStore
}

// The one place that opens IndexedDB through Dexie: the outbox, local orders, device state,
// catalog snapshot and printer choice all live in it.
export function createOfflineDependencies({
  target,
  api,
  queryClient,
  stores,
  network,
}: OfflineWiring): OfflineDependencies {
  const { sync, localTickets, localOrders, database } = createSyncDependencies({
    dexie: new Dexie(MISE_DATABASE_NAME),
    api,
    stores,
    network,
    focus: createBrowserFocusSource(target),
    clock: systemClock,
    random: Math.random,
    // Inicio's totals and Pedidos' list add queued sales on top of the server's, so all refresh.
    // A synced expense joins the Gastos list and its "Insumos por consumir" (the tablero's report).
    onLocalDataChanged: () => {
      void queryClient.invalidateQueries({ queryKey: HOME_QUERY_KEYS.localTickets })
      void queryClient.invalidateQueries({ queryKey: HOME_QUERY_KEYS.daySummary })
      void queryClient.invalidateQueries({ queryKey: ORDERS_QUERY_KEYS.all })
      void queryClient.invalidateQueries({ queryKey: EXPENSES_QUERY_KEYS.all })
      void queryClient.invalidateQueries({ queryKey: DASHBOARD_QUERY_KEYS.all })
    },
  })
  const catalog: CatalogDependencies = {
    store: createDexieRecordStore(
      database.catalogSnapshot,
      SINGLE_RECORD_KEY,
      catalogSnapshotSchema,
    ),
    gateway: createApiCatalogGateway(api),
    network,
  }
  const printerRecord = createDexieRecordStore(
    database.printerConfig,
    SINGLE_RECORD_KEY,
    printerConfigSchema,
  )
  const printerConfig: PrinterConfigStore = {
    load: () => printerRecord.read(),
    save: (config) => printerRecord.save(config),
  }
  return { sync, catalog, localTickets, localOrders, printerConfig }
}
