import { passkeyClient } from "@better-auth/passkey/client"
import { QueryClient } from "@tanstack/react-query"
import { createAuthClient } from "better-auth/client"
import type { KyInstance } from "ky"
import {
  AUTH_CLIENT_BASE_PATH,
  type AuthDependencies,
  createBetterAuthGateway,
  createLocalDeviceAuthMemory,
  markSessionExpired,
} from "@/features/auth"
import type { CatalogDependencies } from "@/features/catalog"
import {
  createApiExportGateway,
  createBrowserFileSaver,
  type ExportsDependencies,
} from "@/features/exports"
import { createApiHomeDataSource, type HomeDataSource } from "@/features/home"
import { createApiOrdersGateway, type OrdersDependencies } from "@/features/orders"
import {
  createApiTicketProfileLoader,
  createBrowserPrintingService,
  type PrintingService,
} from "@/features/printing"
import { type CartStore, createCartStore } from "@/features/selling"
import {
  createApiClient,
  createBrowserNetworkStatus,
  createDeviceStatusStores,
  createIndexedDbCacheStorage,
  createQueryPersistOptions,
  type DeviceStatusStores,
  detectShellLayout,
  type NetworkStatusSource,
  type QueryPersistOptions,
  type ShellLayout,
  systemClock,
} from "@/features/shared"
import type { SyncDependencies } from "@/features/sync"
import { createOfflineDependencies } from "./create-offline-dependencies"

export interface AppDependencies {
  queryClient: QueryClient
  queryPersistence: QueryPersistOptions
  auth: AuthDependencies
  apiClient: KyInstance
  homeData: HomeDataSource
  deviceStatus: DeviceStatusStores
  printing: PrintingService
  network: NetworkStatusSource
  shellLayout: ShellLayout
  sync: SyncDependencies
  catalog: CatalogDependencies
  cart: CartStore
  orders: OrdersDependencies
  exports: ExportsDependencies
}

// The composition root: the only place that builds concrete adapters (Better Auth, Ky,
// localStorage, IndexedDB, Dexie, the browser's network events, the printer) and hands them to
// the features.
export function createAppDependencies(target: Window): AppDependencies {
  const queryClient = new QueryClient()
  const authClient = createAuthClient({
    baseURL: target.location.origin,
    basePath: AUTH_CLIENT_BASE_PATH,
    plugins: [passkeyClient()],
  })
  const apiClient = createApiClient({ onSessionExpired: () => markSessionExpired(queryClient) })
  const deviceStatus = createDeviceStatusStores()
  const network = createBrowserNetworkStatus(target)
  const offline = createOfflineDependencies({
    target,
    api: apiClient,
    queryClient,
    stores: deviceStatus,
    network,
  })
  return {
    queryClient,
    queryPersistence: createQueryPersistOptions(createIndexedDbCacheStorage()),
    auth: {
      gateway: createBetterAuthGateway(authClient),
      memory: createLocalDeviceAuthMemory(target.localStorage),
    },
    apiClient,
    homeData: createApiHomeDataSource({
      api: apiClient,
      clock: systemClock,
      localTickets: offline.localTickets,
    }),
    deviceStatus,
    printing: createBrowserPrintingService(target, {
      configStore: offline.printerConfig,
      reportStatus: (status) => deviceStatus.printer.getState().statusChanged(status),
      loadProfile: createApiTicketProfileLoader({ api: apiClient, queryClient }),
    }),
    network,
    shellLayout: detectShellLayout(target),
    sync: offline.sync,
    catalog: offline.catalog,
    cart: createCartStore(),
    orders: { gateway: createApiOrdersGateway(apiClient), localOrders: offline.localOrders },
    exports: { gateway: createApiExportGateway(apiClient), saver: createBrowserFileSaver(target) },
  }
}
