import { ORDER_ERROR, ORDER_PATH, ORDERS_PATH, orderListQuerySchema } from "@workspace/contracts"
import { Hono } from "hono"
import { type AppEnv, ERROR_CODES, HTTP_STATUS } from "../../shared"
import { orderServiceFrom } from "../providers/order-service-provider"

export const orderRoutes = new Hono<AppEnv>()
  .get(ORDERS_PATH, async (c) => {
    const query = orderListQuerySchema.safeParse(c.req.query())
    if (!query.success) {
      return c.json({ error: ERROR_CODES.invalidQuery }, HTTP_STATUS.badRequest)
    }
    return c.json(await orderServiceFrom(c.var).list(query.data), HTTP_STATUS.ok)
  })
  .get(ORDER_PATH, async (c) => {
    const detail = await orderServiceFrom(c.var).detail(c.req.param("id"))
    if (detail === null) {
      return c.json({ error: ORDER_ERROR.notFound }, HTTP_STATUS.notFound)
    }
    return c.json(detail, HTTP_STATUS.ok)
  })
