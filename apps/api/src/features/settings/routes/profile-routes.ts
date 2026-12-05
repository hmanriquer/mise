import {
  PROFILE_ERROR,
  SETTINGS_PROFILE_PATH,
  updateBusinessProfileRequestSchema,
} from "@workspace/contracts"
import { type Context, Hono } from "hono"
import { type AppEnv, ERROR_CODES, HTTP_STATUS } from "../../shared"
import { profileServiceFrom } from "../providers/profile-service-provider"
import { PROFILE_OUTCOME, type ProfileResult } from "../services/profile-service"

function toResponse(c: Context<AppEnv>, result: ProfileResult) {
  if (result.outcome === PROFILE_OUTCOME.notFound) {
    return c.json({ error: PROFILE_ERROR.notFound }, HTTP_STATUS.notFound)
  }
  if (result.outcome === PROFILE_OUTCOME.versionConflict) {
    return c.json({ error: PROFILE_ERROR.versionConflict }, HTTP_STATUS.conflict)
  }
  return c.json(result.profile, HTTP_STATUS.ok)
}

export const profileRoutes = new Hono<AppEnv>()
  .get(SETTINGS_PROFILE_PATH, async (c) => toResponse(c, await profileServiceFrom(c.var).get()))
  .put(SETTINGS_PROFILE_PATH, async (c) => {
    const request = updateBusinessProfileRequestSchema.safeParse(
      await c.req.json().catch(() => null),
    )
    if (!request.success) {
      return c.json({ error: ERROR_CODES.invalidBody }, HTTP_STATUS.badRequest)
    }
    return toResponse(c, await profileServiceFrom(c.var).update(request.data))
  })
