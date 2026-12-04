import {
  ORDERS_PATH,
  type OrderListQuery,
  orderDetailSchema,
  orderListResponseSchema,
  orderPath,
} from "@workspace/contracts"
import type { KyInstance } from "ky"
import type { OrdersGateway } from "../types/orders-ports"

// Unset filters stay out of the query string.
function toSearchParams(query: OrderListQuery): Record<string, string> {
  return Object.fromEntries(
    Object.entries(query)
      .filter(([, value]) => value !== undefined)
      .map(([key, value]) => [key, String(value)]),
  )
}

// GET /api/v1/orders and /orders/:id; every response is parsed with the shared contract.
export function createApiOrdersGateway(api: KyInstance): OrdersGateway {
  return {
    async list(query) {
      const response = await api.get(ORDERS_PATH, { searchParams: toSearchParams(query) }).json()
      return orderListResponseSchema.parse(response)
    },
    async detail(orderId) {
      return orderDetailSchema.parse(await api.get(orderPath(orderId)).json())
    },
  }
}
