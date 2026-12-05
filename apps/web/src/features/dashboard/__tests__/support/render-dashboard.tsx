import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { type AnyRoute, createRoute, useNavigate } from "@tanstack/react-router"
import type { ReportSummary } from "@workspace/contracts"
import { vi } from "vitest"
import {
  ApiClientProvider,
  ClockProvider,
  createApiClient,
  createDeviceStatusStores,
  DeviceStatusProvider,
  ROUTES,
} from "@/features/shared"
import { createFakeNetwork, fixedClock } from "@/test/fakes"
import { renderRoutes } from "@/test/render-routes"
import { SalesChartProvider } from "../../providers/sales-chart-provider"
import { DashboardSection } from "../../sections/dashboard-section"
import { dashboardSearchSchema } from "../../types/dashboard-search"
import type { SalesChartProps } from "../../types/sales-chart"

// Friday 20 November 2026, 21:50 in Mexico City.
export const DASHBOARD_NOW = Date.parse("2026-11-21T03:50:00.000Z")
export const FAKE_CHART_LABEL = "Serie de ventas y gastos"

// Stands in for Recharts and lists what it was given, so tests see the series untouched.
function FakeSalesChart({ series }: SalesChartProps) {
  return (
    <ul aria-label={FAKE_CHART_LABEL}>
      {series.map((day) => (
        <li key={day.date}>{`${day.date} ${day.salesCents} ${day.expensesCents}`}</li>
      ))}
    </ul>
  )
}

type SummaryResponder = (url: URL) => Response | Promise<Response>

export function respondWith(summary: ReportSummary): SummaryResponder {
  return () => Response.json(summary)
}

function buildRoutes(root: AnyRoute): AnyRoute[] {
  const dashboardRoute = createRoute({
    getParentRoute: () => root,
    path: ROUTES.dashboard,
    validateSearch: dashboardSearchSchema,
    component: function DashboardPage() {
      const navigate = useNavigate()
      return (
        <DashboardSection
          search={dashboardRoute.useSearch()}
          onSearchChange={(search) => navigate({ to: ROUTES.dashboard, search })}
        />
      )
    },
  })
  return [dashboardRoute]
}

interface RenderDashboardOptions {
  initialPath?: string
  respond: SummaryResponder
  queryClient?: QueryClient
  online?: boolean
}

// The real tablero against a fake API (through the real Ky client) on Friday 2026-11-20.
export function renderDashboard({
  initialPath,
  respond,
  queryClient,
  online = true,
}: RenderDashboardOptions) {
  const client = queryClient ?? new QueryClient({ defaultOptions: { queries: { retry: false } } })
  const fetch = vi.fn(async (request: Request) => respond(new URL(request.url)))
  const api = createApiClient({
    onSessionExpired: vi.fn(),
    fetch: fetch as typeof globalThis.fetch,
  })
  const rendered = renderRoutes({
    initialPath: initialPath ?? ROUTES.dashboard,
    routes: buildRoutes,
    withProviders: (app) => (
      <QueryClientProvider client={client}>
        <ApiClientProvider value={api}>
          <DeviceStatusProvider
            stores={createDeviceStatusStores()}
            network={createFakeNetwork(online)}
          >
            <ClockProvider value={fixedClock(DASHBOARD_NOW)}>
              <SalesChartProvider value={FakeSalesChart}>{app}</SalesChartProvider>
            </ClockProvider>
          </DeviceStatusProvider>
        </ApiClientProvider>
      </QueryClientProvider>
    ),
  })
  const requestedDates = () =>
    fetch.mock.calls.map(([request]) => new URL(request.url).searchParams.get("date"))
  return { ...rendered, fetch, requestedDates, queryClient: client }
}
