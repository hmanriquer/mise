import { PersistQueryClientProvider } from "@tanstack/react-query-persist-client"
import { ClientOnly } from "@tanstack/react-router"
import { type ReactNode, useState } from "react"
import { AuthProvider } from "@/features/auth"
import { CatalogProvider } from "@/features/catalog"
import { ExpenseRecorderProvider } from "@/features/expenses"
import { HomeDataSourceProvider } from "@/features/home"
import { PrintingProvider } from "@/features/printing"
import { CartProvider } from "@/features/selling"
import { ApiClientProvider, DeviceStatusProvider, ShellLayoutProvider } from "@/features/shared"
import { SyncProvider } from "@/features/sync"
import { createAppDependencies } from "./create-app-dependencies"

function BrowserProviders({ children }: { children: ReactNode }) {
  const [dependencies] = useState(() => createAppDependencies(window))

  return (
    <PersistQueryClientProvider
      client={dependencies.queryClient}
      persistOptions={dependencies.queryPersistence}
    >
      <AuthProvider value={dependencies.auth}>
        <ApiClientProvider value={dependencies.apiClient}>
          <DeviceStatusProvider stores={dependencies.deviceStatus} network={dependencies.network}>
            <SyncProvider value={dependencies.sync}>
              <CatalogProvider value={dependencies.catalog}>
                <ShellLayoutProvider value={dependencies.shellLayout}>
                  <PrintingProvider value={dependencies.printing}>
                    <HomeDataSourceProvider value={dependencies.homeData}>
                      <CartProvider value={dependencies.cart}>
                        <ExpenseRecorderProvider value={dependencies.sync.outbox}>
                          {children}
                        </ExpenseRecorderProvider>
                      </CartProvider>
                    </HomeDataSourceProvider>
                  </PrintingProvider>
                </ShellLayoutProvider>
              </CatalogProvider>
            </SyncProvider>
          </DeviceStatusProvider>
        </ApiClientProvider>
      </AuthProvider>
    </PersistQueryClientProvider>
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
