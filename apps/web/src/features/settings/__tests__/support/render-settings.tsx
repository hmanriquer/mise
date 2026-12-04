import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { type AnyRoute, createRoute, useNavigate } from "@tanstack/react-router"
import { Toaster } from "@workspace/ui/components/sonner"
import { vi } from "vitest"
import { type AuthGateway, AuthProvider } from "@/features/auth"
import {
  ApiClientProvider,
  ClockProvider,
  createApiClient,
  createDeviceStatusStores,
  DeviceStatusProvider,
  ROUTES,
} from "@/features/shared"
import { type SyncDependencies, SyncProvider } from "@/features/sync"
import {
  createFakeAuthGateway,
  createFakeNetwork,
  createTestDeviceAuthMemory,
  fixedClock,
} from "@/test/fakes"
import { renderRoutes } from "@/test/render-routes"
import { DEFAULT_SETTINGS_SECTION, type SettingsSection } from "../../constants/settings-sections"
import { SettingsSection as SettingsScreen } from "../../sections/settings-section"
import { settingsSearchSchema } from "../../types/settings-search"
import type { createFakeSettingsApi } from "./fake-settings-api"
import { FRIDAY_EVENING } from "./settings-fixtures"

export const THIS_DEVICE = { code: "A", label: "Mostrador" } as const
const APP_ORIGIN = "https://mise.example.workers.dev"

function buildRoutes(root: AnyRoute): AnyRoute[] {
  const settingsRoute = createRoute({
    getParentRoute: () => root,
    path: ROUTES.settings,
    validateSearch: settingsSearchSchema,
    component: function SettingsPage() {
      const navigate = useNavigate()
      return (
        <SettingsScreen
          section={settingsRoute.useSearch().seccion ?? DEFAULT_SETTINGS_SECTION}
          onSectionChange={(seccion) => navigate({ to: ROUTES.settings, search: { seccion } })}
          appOrigin={APP_ORIGIN}
          copyText={async () => undefined}
        />
      )
    },
  })
  return [settingsRoute, createRoute({ getParentRoute: () => root, path: ROUTES.login })]
}

interface RenderSettingsOptions {
  api: ReturnType<typeof createFakeSettingsApi>
  section?: SettingsSection
  gateway?: AuthGateway
}

// /ajustes on device A against a fake API (through the real Ky client), Friday 21:16.
export function renderSettings({ api, section, gateway }: RenderSettingsOptions) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  const stores = createDeviceStatusStores()
  stores.device.getState().registered(THIS_DEVICE.code, THIS_DEVICE.label)
  const auth = { gateway: gateway ?? createFakeAuthGateway(), memory: createTestDeviceAuthMemory() }
  // Only the device registry's relabel is reached from Ajustes; it updates the shell's identity.
  const relabel = vi.fn(async (label: string) =>
    stores.device.getState().registered(THIS_DEVICE.code, label),
  )
  const sync = { devices: { relabel } } as unknown as SyncDependencies
  const client = createApiClient({ onSessionExpired: vi.fn(), fetch: api.fetch })
  const search = section === undefined ? "" : `?seccion=${section}`

  const rendered = renderRoutes({
    initialPath: `${ROUTES.settings}${search}`,
    routes: buildRoutes,
    withProviders: (app) => (
      <QueryClientProvider client={queryClient}>
        <ApiClientProvider value={client}>
          <AuthProvider value={auth}>
            <DeviceStatusProvider stores={stores} network={createFakeNetwork(true)}>
              <SyncProvider value={sync}>
                <ClockProvider value={fixedClock(FRIDAY_EVENING)}>
                  {app}
                  <Toaster />
                </ClockProvider>
              </SyncProvider>
            </DeviceStatusProvider>
          </AuthProvider>
        </ApiClientProvider>
      </QueryClientProvider>
    ),
  })
  return { ...rendered, ...auth, stores, queryClient, relabel }
}
