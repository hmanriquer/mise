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
import { createApiHomeDataSource, type HomeDataSource } from "@/features/home"
import {
  createApiClient,
  createBrowserNetworkStatus,
  createDeviceStatusStores,
  type DeviceStatusStores,
  detectShellLayout,
  type NetworkStatusSource,
  type ShellLayout,
  systemClock,
} from "@/features/shared"
import type { SyncDependencies } from "@/features/sync"
import { createOfflineDependencies } from "./create-offline-dependencies"

export interface AppDependencies {
  queryClient: QueryClient
  auth: AuthDependencies
  apiClient: KyInstance
  homeData: HomeDataSource
  deviceStatus: DeviceStatusStores
  network: NetworkStatusSource
  shellLayout: ShellLayout
  sync: SyncDependencies
  catalog: CatalogDependencies
}

// The composition root: the only place that builds concrete adapters (Better Auth, Ky,
// localStorage, Dexie, the browser's network events) and hands them to the features.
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
    network,
    shellLayout: detectShellLayout(target),
    sync: offline.sync,
    catalog: offline.catalog,
  }
}
