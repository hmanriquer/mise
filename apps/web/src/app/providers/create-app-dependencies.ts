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
  createApiClient,
  createBrowserNetworkStatus,
  createDeviceStatusStores,
  type DeviceStatusStores,
  detectShellLayout,
  type NetworkStatusSource,
  type ShellLayout,
  systemClock,
} from "@/features/shared"

export interface AppDependencies {
  queryClient: QueryClient
  auth: AuthDependencies
  apiClient: KyInstance
  homeData: HomeDataSource
  deviceStatus: DeviceStatusStores
  network: NetworkStatusSource
  shellLayout: ShellLayout
}

// The composition root: the only place that builds concrete adapters (Better Auth, Ky,
// localStorage, the browser's network events) and hands them to the features.
export function createAppDependencies(target: Window): AppDependencies {
  const queryClient = new QueryClient()
  const authClient = createAuthClient({
    baseURL: target.location.origin,
    basePath: AUTH_CLIENT_BASE_PATH,
    plugins: [passkeyClient()],
  })
  const apiClient = createApiClient({ onSessionExpired: () => markSessionExpired(queryClient) })
  return {
    queryClient,
    auth: {
      gateway: createBetterAuthGateway(authClient),
      memory: createLocalDeviceAuthMemory(target.localStorage),
    },
    apiClient,
    homeData: createApiHomeDataSource({ api: apiClient, clock: systemClock }),
    deviceStatus: createDeviceStatusStores(),
    network: createBrowserNetworkStatus(target),
    shellLayout: detectShellLayout(target),
  }
}
