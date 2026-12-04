import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { type AnyRoute, createRoute, Outlet } from "@tanstack/react-router"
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
import {
  emptyDayDataSource,
  type HomeDataSource,
  HomeDataSourceProvider,
  HomeSection,
} from "@/features/home"
import { SellPlaceholderSection } from "@/features/selling"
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
}

// Device registration is not rendered here, so the device is already registered by default.
function registeredDeviceStores(): DeviceStatusStores {
  const stores = createDeviceStatusStores()
  stores.device.getState().registered(TEST_DEVICE.code, TEST_DEVICE.label)
  return stores
}

function buildRoutes(root: AnyRoute): AnyRoute[] {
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
      pageRoute(appLayout, ROUTES.sell, SellPlaceholderSection),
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

  const withProviders = (app: ReactNode) => (
    <QueryClientProvider client={queryClient}>
      <AuthProvider value={{ gateway, memory }}>
        <DeviceStatusProvider stores={stores} network={createFakeNetwork(options.online ?? true)}>
          <ClockProvider value={options.clock ?? fixedClock(TEST_NOW)}>
            <ShellLayoutProvider value={options.shellLayout ?? SHELL_LAYOUT.pc}>
              <HomeDataSourceProvider value={options.homeData ?? emptyDayDataSource}>
                {app}
              </HomeDataSourceProvider>
            </ShellLayoutProvider>
          </ClockProvider>
        </DeviceStatusProvider>
      </AuthProvider>
    </QueryClientProvider>
  )

  const rendered = renderRoutes({
    initialPath: options.initialPath,
    routes: buildRoutes,
    withProviders,
  })
  return { ...rendered, gateway, memory, stores, queryClient }
}
