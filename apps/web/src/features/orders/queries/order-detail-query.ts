import { useQuery } from "@tanstack/react-query"
import type { BusinessDate } from "@workspace/contracts"
import { DEVICE_PHASE, useDeviceIdentity } from "@/features/shared"
import { LOCAL_ORDER_SYNC_STATE } from "@/features/sync"
import { type DetailState, pickOrderDetail } from "../helpers/order-detail-view"
import { useOrdersDependencies } from "../providers/orders-provider"
import { ORDERS_QUERY_KEYS, useLocalOrders } from "./order-queries"

interface OrderDetailOptions {
  orderId: string
  today: BusinessDate
  offline: boolean
}

// The open order: the server's detail when it has it, else this device's own record.
export function useOrderDetail({ orderId, today, offline }: OrderDetailOptions): DetailState {
  const { gateway } = useOrdersDependencies()
  const identity = useDeviceIdentity()
  const local = useLocalOrders(today).find((order) => order.id === orderId)
  // A queued sale is not on the server yet: asking would only answer 404.
  const askServer =
    !offline && (local === undefined || local.sync.state !== LOCAL_ORDER_SYNC_STATE.pending)
  const server = useQuery({
    queryKey: ORDERS_QUERY_KEYS.detail(orderId),
    queryFn: () => gateway.detail(orderId),
    enabled: askServer,
  })
  return pickOrderDetail({
    server: { unavailable: server.isError || !askServer, data: server.data },
    local,
    deviceCode: identity.phase === DEVICE_PHASE.registered ? identity.code : null,
  })
}
