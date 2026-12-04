import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { type AnyRoute, createRoute, useNavigate } from "@tanstack/react-router"
import type { OrderDetail, OrderListResponse } from "@workspace/contracts"
import { Toaster } from "@workspace/ui/components/sonner"
import { vi } from "vitest"
import { PRINT_OUTCOME } from "@/features/printing"
import {
  ClockProvider,
  createDeviceStatusStores,
  DeviceStatusProvider,
  ROUTES,
} from "@/features/shared"
import type { LocalOrder } from "@/features/sync"
import { createFakeNetwork, fixedClock } from "@/test/fakes"
import { renderRoutes } from "@/test/render-routes"
import { OrdersProvider } from "../../providers/orders-provider"
import { OrdersSectionView } from "../../sections/orders-section-view"
import type { OrderActions, OrdersGateway } from "../../types/orders-ports"
import { ordersSearchSchema } from "../../types/orders-search"
import { DEVICE_CODE, listResponse, NOW } from "./order-fixtures"

const DEVICE_LABEL = "Tableta"

interface RenderOrdersOptions {
  initialPath?: string
  online?: boolean
  localOrders?: LocalOrder[]
  list?: OrdersGateway["list"]
  details?: OrderDetail[]
}

export function createFakeActions(): OrderActions {
  return {
    voidOrder: vi.fn(async () => undefined),
    printKitchenTicket: vi.fn(async () => PRINT_OUTCOME.printed),
    printCustomerTicket: vi.fn(async () => PRINT_OUTCOME.printed),
  }
}

export function respondWithList(response: OrderListResponse): OrdersGateway["list"] {
  return vi.fn(async () => response)
}

function buildRoutes(actions: OrderActions) {
  return (root: AnyRoute): AnyRoute[] => {
    const ordersRoute = createRoute({
      getParentRoute: () => root,
      path: ROUTES.orders,
      validateSearch: ordersSearchSchema,
      component: function OrdersPage() {
        const navigate = useNavigate()
        return (
          <OrdersSectionView
            search={ordersRoute.useSearch()}
            onSearchChange={(search) => navigate({ to: ROUTES.orders, search })}
            actions={actions}
          />
        )
      },
    })
    return [ordersRoute]
  }
}

// The real Pedidos screen on Friday 2026-11-20 against a fake server, a fake device store
// and fake outbox/printer actions.
export function renderOrders({
  initialPath,
  online = true,
  localOrders = [],
  list = respondWithList(listResponse([])),
  details = [],
}: RenderOrdersOptions = {}) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  const actions = createFakeActions()
  const gateway: OrdersGateway = {
    list,
    detail: vi.fn(async (orderId: string) => {
      const found = details.find((detail) => detail.id === orderId)
      if (found === undefined) {
        throw new Error(`No detail for ${orderId}`)
      }
      return found
    }),
  }
  const store = { listForBusinessDate: vi.fn(async () => localOrders) }
  // This device made the local sales, so it is registered as device A.
  const deviceStatus = createDeviceStatusStores()
  deviceStatus.device.getState().registered(DEVICE_CODE, DEVICE_LABEL)
  const rendered = renderRoutes({
    initialPath: initialPath ?? ROUTES.orders,
    routes: buildRoutes(actions),
    withProviders: (app) => (
      <QueryClientProvider client={queryClient}>
        <DeviceStatusProvider stores={deviceStatus} network={createFakeNetwork(online)}>
          <ClockProvider value={fixedClock(NOW)}>
            <OrdersProvider value={{ gateway, localOrders: store }}>
              {app}
              <Toaster />
            </OrdersProvider>
          </ClockProvider>
        </DeviceStatusProvider>
      </QueryClientProvider>
    ),
  })
  return { ...rendered, actions, gateway }
}

export function ordersPath(search: Record<string, string>): string {
  return `${ROUTES.orders}?${new URLSearchParams(search).toString()}`
}
