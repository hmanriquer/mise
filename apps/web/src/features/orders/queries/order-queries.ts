import { keepPreviousData, useQuery } from "@tanstack/react-query"
import type { BusinessDate, OrderListQuery } from "@workspace/contracts"
import type { LocalOrder } from "@/features/sync"
import { buildOrdersOverview, type OrdersOverview } from "../helpers/orders-overview"
import { toListQuery } from "../helpers/orders-view"
import { useOrdersDependencies } from "../providers/orders-provider"
import type { OrdersView } from "../types/orders-view"

export const ORDERS_QUERY_KEYS = {
  all: ["orders"],
  list: (query: OrderListQuery) => ["orders", "list", query],
  detail: (orderId: string) => ["orders", "detail", orderId],
  local: (date: BusinessDate) => ["orders", "local", date],
} as const

const NO_LOCAL_ORDERS: LocalOrder[] = []

// This device's sales of the day, straight from IndexedDB.
export function useLocalOrders(date: BusinessDate): LocalOrder[] {
  const { localOrders } = useOrdersDependencies()
  const query = useQuery({
    queryKey: ORDERS_QUERY_KEYS.local(date),
    queryFn: () => localOrders.listForBusinessDate(date),
    // Local data: it must load offline as well.
    networkMode: "always",
  })
  return query.data ?? NO_LOCAL_ORDERS
}

export function useOrdersOverview(view: OrdersView): OrdersOverview & { refetch: () => void } {
  const { gateway } = useOrdersDependencies()
  const query = toListQuery(view)
  const local = useLocalOrders(view.today)
  const server = useQuery({
    queryKey: ORDERS_QUERY_KEYS.list(query),
    queryFn: () => gateway.list(query),
    enabled: !view.offline,
    // A new page or filter keeps the old rows until the new ones arrive.
    placeholderData: keepPreviousData,
  })
  const overview = buildOrdersOverview({
    view,
    local,
    server: { failed: server.isError, data: server.data },
  })
  return { ...overview, refetch: () => void server.refetch() }
}
