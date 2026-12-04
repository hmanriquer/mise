import { createContext, useContext } from "react"
import type { OrdersDependencies } from "../types/orders-ports"

const OrdersContext = createContext<OrdersDependencies | null>(null)

export const OrdersProvider = OrdersContext

export function useOrdersDependencies(): OrdersDependencies {
  const dependencies = useContext(OrdersContext)
  if (dependencies === null) {
    throw new Error("useOrdersDependencies must be used inside OrdersProvider")
  }
  return dependencies
}
