import { DEVICE_ERROR, SYNC_BATCH_SIZE, SYNC_ERROR, SYNC_PATH } from "@workspace/contracts"
import { Hono } from "hono"
import { type AppEnv, ERROR_CODES, HTTP_STATUS } from "../../shared"
import { syncServiceFrom } from "../providers/sync-service-provider"
import { syncEnvelopeSchema } from "../schemas/sync-envelope-schema"
import { SYNC_OUTCOME } from "../services/sync-service"

export const syncRoutes = new Hono<AppEnv>().post(SYNC_PATH, async (c) => {
  const envelope = syncEnvelopeSchema.safeParse(await c.req.json().catch(() => null))
  if (!envelope.success) {
    return c.json({ error: ERROR_CODES.invalidBody }, HTTP_STATUS.badRequest)
  }
  if (envelope.data.events.length > SYNC_BATCH_SIZE) {
    return c.json({ error: SYNC_ERROR.batchTooLarge }, HTTP_STATUS.payloadTooLarge)
  }
  const outcome = await syncServiceFrom(c.var).sync(envelope.data.events)
  if (outcome.outcome === SYNC_OUTCOME.deviceRevoked) {
    return c.json({ error: DEVICE_ERROR.revoked }, HTTP_STATUS.forbidden)
  }
  return c.json({ results: outcome.results }, HTTP_STATUS.ok)
})
