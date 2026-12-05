import {
  ORDER_STATUS,
  ORDERS_PAGE_SIZE,
  type OrderDetail,
  type OrderListQuery,
  type OrderListResponse,
  type OrderListTotals,
  type OrderStatus,
  toPageInfo,
} from "@workspace/contracts"
import { toPageWindow } from "../../shared"
import { toOrderDetail, toOrderSummary } from "../helpers/to-order-response"
import type { OrderRepository } from "../repositories/order-repository"

const ITEMS_BY_STATUS: Record<OrderStatus, (totals: OrderListTotals) => number> = {
  [ORDER_STATUS.active]: (totals) => totals.orderCount,
  [ORDER_STATUS.voided]: (totals) => totals.voidedCount,
  [ORDER_STATUS.all]: (totals) => totals.orderCount + totals.voidedCount,
}

type OrderServiceDependencies = { orders: OrderRepository }

// Orders are written only by sync; this service reads the history.
export function createOrderService({ orders }: OrderServiceDependencies) {
  return {
    async list({ page, ...filters }: OrderListQuery): Promise<OrderListResponse> {
      const { totals, rows } = await orders.listPage(filters, toPageWindow(page, ORDERS_PAGE_SIZE))
      return {
        ...toPageInfo(page, ORDERS_PAGE_SIZE, ITEMS_BY_STATUS[filters.status](totals)),
        items: rows.map(toOrderSummary),
        totals,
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
