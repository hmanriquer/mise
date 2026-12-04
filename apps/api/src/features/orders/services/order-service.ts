import {
  ORDERS_PAGE_SIZE,
  type OrderDetail,
  type OrderListQuery,
  type OrderListResponse,
  toPageInfo,
} from "@workspace/contracts"
import { toPageWindow } from "../../shared"
import { toOrderDetail, toOrderSummary } from "../helpers/to-order-response"
import type { OrderRepository } from "../repositories/order-repository"

type OrderServiceDependencies = { orders: OrderRepository }

// Orders are written only by sync; this service reads the history.
export function createOrderService({ orders }: OrderServiceDependencies) {
  return {
    async list({ page, ...filters }: OrderListQuery): Promise<OrderListResponse> {
      const { totalItems, rows } = await orders.listPage(
        filters,
        toPageWindow(page, ORDERS_PAGE_SIZE),
      )
      return {
        ...toPageInfo(page, ORDERS_PAGE_SIZE, totalItems),
        items: rows.map(toOrderSummary),
      }
    },

    // Null when no order has this id.
    async detail(orderId: string): Promise<OrderDetail | null> {
      const found = await orders.findDetail(orderId)
      return found === null ? null : toOrderDetail(found.row, found.lines)
    },
  }
}

export type OrderService = ReturnType<typeof createOrderService>
