import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { type AnyRoute, createRoute, Outlet } from "@tanstack/react-router"
import type { CatalogResponse } from "@workspace/contracts"
import type { ReactNode } from "react"
import {
  AuthenticatedLayout,
  type AuthGateway,
  AuthProvider,
  type DeviceAuthMemory,
  LoginSection,
  loginModeOf,
  loginSearchSchema,
} from "@/features/auth"
import { CatalogProvider } from "@/features/catalog"
import {
  emptyDayDataSource,
  type HomeDataSource,
  HomeDataSourceProvider,
  HomeSection,
} from "@/features/home"
import {
  CartProvider,
  type CartStore,
  type CheckoutSlotProps,
  createCartStore,
  SellSection,
} from "@/features/selling"
import {
  type Clock,
  ClockProvider,
  createDeviceStatusStores,
  DeviceStatusProvider,
  type DeviceStatusStores,
  ROUTES,
  SHELL_LAYOUT,
  type ShellLayout,
  ShellLayoutProvider,
} from "@/features/shared"
import {
  createFakeAuthGateway,
  createFakeNetwork,
  createStoredCatalog,
  createTestDeviceAuthMemory,
  fixedClock,
} from "./fakes"
import { layoutRoute, pageRoute, renderRoutes } from "./render-routes"

// Friday 20 November 2026, 21:50 in Mexico City.
export const TEST_NOW = Date.parse("2026-11-21T03:50:00.000Z")
const AUTHENTICATED_LAYOUT_ID = "authenticated"
export const TEST_DEVICE = { code: "A", label: "Mostrador" } as const

export interface TestAppOptions {
  initialPath: string
  gateway?: AuthGateway
  memory?: DeviceAuthMemory
  stores?: DeviceStatusStores
  online?: boolean
  homeData?: HomeDataSource
  clock?: Clock
  shellLayout?: ShellLayout
  // The catalog this device stored; null when it never got one.
  catalog?: CatalogResponse | null
  cart?: CartStore
  checkout?: (props: CheckoutSlotProps) => ReactNode
}

// Device registration is not rendered here, so the device is already registered by default.
function registeredDeviceStores(): DeviceStatusStores {
  const stores = createDeviceStatusStores()
  stores.device.getState().registered(TEST_DEVICE.code, TEST_DEVICE.label)
  return stores
}

function buildRoutes(root: AnyRoute, options: TestAppOptions): AnyRoute[] {
  const loginRoute = createRoute({
    getParentRoute: () => root,
    path: ROUTES.login,
    validateSearch: loginSearchSchema,
    component: () => <LoginSection mode={loginModeOf(loginRoute.useSearch())} />,
  })
  const appLayout = layoutRoute(root, AUTHENTICATED_LAYOUT_ID, () => (
    <AuthenticatedLayout>
      <Outlet />
    </AuthenticatedLayout>
  ))
  return [
    loginRoute,
    appLayout.addChildren([
      pageRoute(appLayout, ROUTES.home, HomeSection),
      pageRoute(appLayout, ROUTES.sell, () => <SellSection checkout={options.checkout} />),
    ]),
  ]
}

// The real login, guard, shell and Inicio with every port faked; each call starts from scratch.
export function renderApp(options: TestAppOptions) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  const gateway = options.gateway ?? createFakeAuthGateway()
  const memory = options.memory ?? createTestDeviceAuthMemory()
  const stores = options.stores ?? registeredDeviceStores()
  const cart = options.cart ?? createCartStore()
  const catalog = createStoredCatalog(options.catalog ?? null)

  const withProviders = (app: ReactNode) => (
    <QueryClientProvider client={queryClient}>
      <AuthProvider value={{ gateway, memory }}>
        <DeviceStatusProvider stores={stores} network={createFakeNetwork(options.online ?? true)}>
          <ClockProvider value={options.clock ?? fixedClock(TEST_NOW)}>
            <ShellLayoutProvider value={options.shellLayout ?? SHELL_LAYOUT.pc}>
              <HomeDataSourceProvider value={options.homeData ?? emptyDayDataSource}>
                <CatalogProvider value={catalog}>
                  <CartProvider value={cart}>{app}</CartProvider>
                </CatalogProvider>
              </HomeDataSourceProvider>
            </ShellLayoutProvider>
          </ClockProvider>
        </DeviceStatusProvider>
      </AuthProvider>
    </QueryClientProvider>
  )

  const rendered = renderRoutes({
    initialPath: options.initialPath,
    routes: (root) => buildRoutes(root, options),
    withProviders,
  })
  return { ...rendered, gateway, memory, stores, queryClient, cart }
}
