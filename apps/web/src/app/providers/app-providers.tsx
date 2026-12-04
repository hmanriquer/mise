import { QueryClientProvider } from "@tanstack/react-query"
import { ClientOnly } from "@tanstack/react-router"
import { type ReactNode, useState } from "react"
import { AuthProvider } from "@/features/auth"
import { CatalogProvider } from "@/features/catalog"
import { HomeDataSourceProvider } from "@/features/home"
import { ApiClientProvider, DeviceStatusProvider, ShellLayoutProvider } from "@/features/shared"
import { SyncProvider } from "@/features/sync"
import { createAppDependencies } from "./create-app-dependencies"

function BrowserProviders({ children }: { children: ReactNode }) {
  const [dependencies] = useState(() => createAppDependencies(window))

  return (
    <QueryClientProvider client={dependencies.queryClient}>
      <AuthProvider value={dependencies.auth}>
        <ApiClientProvider value={dependencies.apiClient}>
          <DeviceStatusProvider stores={dependencies.deviceStatus} network={dependencies.network}>
            <SyncProvider value={dependencies.sync}>
              <CatalogProvider value={dependencies.catalog}>
                <ShellLayoutProvider value={dependencies.shellLayout}>
                  <HomeDataSourceProvider value={dependencies.homeData}>
                    {children}
                  </HomeDataSourceProvider>
                </ShellLayoutProvider>
              </CatalogProvider>
            </SyncProvider>
          </DeviceStatusProvider>
        </ApiClientProvider>
      </AuthProvider>
    </QueryClientProvider>
  )
}

// The SPA shell is pre-rendered without a window; every route is client-only anyway.
export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ClientOnly>
      <BrowserProviders>{children}</BrowserProviders>
    </ClientOnly>
  )
}
