// Under `${API_PATH_PREFIX}${API_VERSION_PREFIX}`. Orders are created and voided only
// through sync; these routes read them.
export const ORDERS_PATH = "/orders"
export const ORDER_PATH = `${ORDERS_PATH}/:id` as const

export function orderPath(orderId: string): string {
  return `${ORDERS_PATH}/${encodeURIComponent(orderId)}`
}

export const ORDER_ERROR = { notFound: "order_not_found" } as const
