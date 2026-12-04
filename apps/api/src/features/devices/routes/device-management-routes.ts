import {
  DEVICE_ERROR,
  DEVICE_ID_PARAM,
  DEVICES_PATH,
  devicePath,
  revokeDevicePath,
  updateDeviceRequestSchema,
} from "@workspace/contracts"
import { type Context, Hono } from "hono"
import { type AppEnv, ERROR_CODES, HTTP_STATUS } from "../../shared"
import { deviceManagementServiceFrom } from "../providers/device-service-provider"
import type { ManagedDeviceResult } from "../services/device-management-service"
import { DEVICE_OUTCOME } from "../services/device-service"

const DEVICE_ROUTE = devicePath(`:${DEVICE_ID_PARAM}` as const)
const REVOKE_DEVICE_ROUTE = revokeDevicePath(`:${DEVICE_ID_PARAM}` as const)

function toResponse(c: Context<AppEnv>, result: ManagedDeviceResult) {
  if (result.outcome === DEVICE_OUTCOME.notFound) {
    return c.json({ error: DEVICE_ERROR.notFound }, HTTP_STATUS.notFound)
  }
  if (result.outcome === DEVICE_OUTCOME.revoked) {
    return c.json({ error: DEVICE_ERROR.revoked }, HTTP_STATUS.forbidden)
  }
  return c.json(result.device, HTTP_STATUS.ok)
}

// Ajustes: list, rename and revoke the owner's devices.
export const deviceManagementRoutes = new Hono<AppEnv>()
  .get(DEVICES_PATH, async (c) => {
    const devices = await deviceManagementServiceFrom(c.var).list()
    return c.json({ devices }, HTTP_STATUS.ok)
  })
  .patch(DEVICE_ROUTE, async (c) => {
    const request = updateDeviceRequestSchema.safeParse(await c.req.json().catch(() => null))
    if (!request.success) {
      return c.json({ error: ERROR_CODES.invalidBody }, HTTP_STATUS.badRequest)
    }
    const service = deviceManagementServiceFrom(c.var)
    return toResponse(c, await service.rename(c.req.param(DEVICE_ID_PARAM), request.data.label))
  })
  .post(REVOKE_DEVICE_ROUTE, async (c) => {
    const service = deviceManagementServiceFrom(c.var)
    return toResponse(c, await service.revoke(c.req.param(DEVICE_ID_PARAM)))
  })
