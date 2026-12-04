import {
  API_PATH_PREFIX,
  API_VERSION_PREFIX,
  ORDERS_PATH,
  type OrderDetail,
  type OrderListResponse,
  orderDetailSchema,
  orderListResponseSchema,
  orderPath,
} from "@workspace/contracts"
import { expect } from "vitest"
import type { OwnerClient } from "../../../shared/__tests__/support/owner-client"

const V1 = `${API_PATH_PREFIX}${API_VERSION_PREFIX}`
export const ORDERS_URL = `${V1}${ORDERS_PATH}`

export function ordersUrl(query: Record<string, string>): string {
  return `${ORDERS_URL}?${new URLSearchParams(query)}`
}

export function orderUrl(orderId: string): string {
  return `${V1}${orderPath(orderId)}`
}

// Every response must satisfy the contract the web app parses it with.
export async function fetchOrders(
  client: OwnerClient,
  query: Record<string, string>,
): Promise<OrderListResponse> {
  const response = await client.request(ordersUrl(query))
  expect(response.status).toBe(200)
  return orderListResponseSchema.parse(await response.json())
}

export async function fetchOrder(client: OwnerClient, orderId: string): Promise<OrderDetail> {
  const response = await client.request(orderUrl(orderId))
  expect(response.status).toBe(200)
  return orderDetailSchema.parse(await response.json())
}
