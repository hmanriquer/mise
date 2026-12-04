import type { AppVariables } from "../../shared"
import { createOrderRepository } from "../repositories/order-repository"
import { createOrderService } from "../services/order-service"

export function orderServiceFrom(variables: Pick<AppVariables, "db">) {
  return createOrderService({ orders: createOrderRepository(variables.db) })
}
