import {
  CURRENT_DEVICE_PATH,
  claimDevicePath,
  currentDeviceQuerySchema,
  DEVICE_ERROR,
  DEVICE_ID_PARAM,
  DEVICE_ID_QUERY_PARAM,
  DEVICES_PATH,
  registerDeviceRequestSchema,
} from "@workspace/contracts"
import { Hono } from "hono"
import { type AppEnv, ERROR_CODES, HTTP_STATUS } from "../../shared"
import { deviceServiceFrom } from "../providers/device-service-provider"
import { DEVICE_OUTCOME } from "../services/device-service"

const CLAIM_DEVICE_ROUTE = claimDevicePath(`:${DEVICE_ID_PARAM}` as const)

export const deviceRoutes = new Hono<AppEnv>()
  .post(DEVICES_PATH, async (c) => {
    const request = registerDeviceRequestSchema.safeParse(await c.req.json().catch(() => null))
    if (!request.success) {
      return c.json({ error: ERROR_CODES.invalidBody }, HTTP_STATUS.badRequest)
    }
    const result = await deviceServiceFrom(c.var).register(request.data)
    if (result.outcome === DEVICE_OUTCOME.codesExhausted) {
      return c.json({ error: DEVICE_ERROR.codesExhausted }, HTTP_STATUS.conflict)
    }
    return c.json({ id: result.id, code: result.code }, HTTP_STATUS.created)
  })
  .get(CURRENT_DEVICE_PATH, async (c) => {
    const query = currentDeviceQuerySchema.safeParse(c.req.query())
    if (!query.success) {
      return c.json({ error: ERROR_CODES.invalidQuery }, HTTP_STATUS.badRequest)
    }
    const result = await deviceServiceFrom(c.var).current(query.data[DEVICE_ID_QUERY_PARAM])
    if (result.outcome === DEVICE_OUTCOME.notFound) {
      return c.json({ error: DEVICE_ERROR.notFound }, HTTP_STATUS.notFound)
    }
    if (result.outcome === DEVICE_OUTCOME.revoked) {
      return c.json({ error: DEVICE_ERROR.revoked }, HTTP_STATUS.forbidden)
    }
    return c.json({ code: result.code, maxFolioSeqToday: result.maxFolioSeqToday }, HTTP_STATUS.ok)
  })
  .post(CLAIM_DEVICE_ROUTE, async (c) => {
    const result = await deviceServiceFrom(c.var).claim(c.req.param(DEVICE_ID_PARAM))
    if (result.outcome === DEVICE_OUTCOME.notFound) {
      return c.json({ error: DEVICE_ERROR.notFound }, HTTP_STATUS.notFound)
    }
    if (result.outcome === DEVICE_OUTCOME.revoked) {
      return c.json({ error: DEVICE_ERROR.revoked }, HTTP_STATUS.forbidden)
    }
    return c.json(result.device, HTTP_STATUS.ok)
  })
