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
import { createApiHomeDataSource, type HomeDataSource } from "@/features/home"
import {
  createBrowserPrintingService,
  createInMemoryPrinterConfigStore,
  type PrintingService,
} from "@/features/printing"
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
}

// The composition root: the only place that builds concrete adapters (Better Auth, Ky,
// localStorage, IndexedDB, the browser's network events, the printer) and hands them to the features.
export function createAppDependencies(target: Window): AppDependencies {
  const queryClient = new QueryClient()
  const authClient = createAuthClient({
    baseURL: target.location.origin,
    basePath: AUTH_CLIENT_BASE_PATH,
    plugins: [passkeyClient()],
  })
  const apiClient = createApiClient({ onSessionExpired: () => markSessionExpired(queryClient) })
  const deviceStatus = createDeviceStatusStores()
  return {
    queryClient,
    queryPersistence: createQueryPersistOptions(createIndexedDbCacheStorage()),
    auth: {
      gateway: createBetterAuthGateway(authClient),
      memory: createLocalDeviceAuthMemory(target.localStorage),
    },
    apiClient,
    homeData: createApiHomeDataSource({ api: apiClient, clock: systemClock }),
    deviceStatus,
    // The printer choice moves to Dexie (`printerConfig`) when the sync feature lands it.
    printing: createBrowserPrintingService(target, {
      configStore: createInMemoryPrinterConfigStore(),
      reportStatus: (status) => deviceStatus.printer.getState().statusChanged(status),
    }),
    network: createBrowserNetworkStatus(target),
    shellLayout: detectShellLayout(target),
  }
}
