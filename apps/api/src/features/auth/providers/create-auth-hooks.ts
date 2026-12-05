import { deletePasskeyRequestSchema } from "@workspace/contracts"
import { APIError, createAuthMiddleware, getSessionFromCtx, isAPIError } from "better-auth/api"
import { z } from "zod"
import type { AuditLogWriter } from "../../shared"
import { AUTH_ENDPOINT } from "../constants/auth-endpoints"
import { LAST_PASSKEY_CONFIRMATION_REQUIRED } from "../constants/auth-errors"
import { toAuthAuditEntry } from "../helpers/to-auth-audit-entry"
import type { PasskeyRepository } from "../repositories/passkey-repository"
import type { AuthHooks } from "../types/auth-hooks"

const LAST_PASSKEY_COUNT = 1
const REVOKE_OTHER_SESSIONS_FIELD = "revokeOtherSessions"
const requestBodySchema = z.record(z.string(), z.unknown())

type AuthHooksDependencies = {
  auditLog: AuditLogWriter
  passkeys: PasskeyRepository
}

type SessionContext = Parameters<typeof getSessionFromCtx>[0]

// A recovery password change always signs every other device out, whatever the client sent;
// Better Auth gives the device that changed it a fresh session.
function revokingOtherSessions(body: unknown) {
  const request = requestBodySchema.safeParse(body)
  if (!request.success) {
    return undefined
  }
  return { context: { body: { ...request.data, [REVOKE_OTHER_SESSIONS_FIELD]: true } } }
}

export function createAuthHooks({ auditLog, passkeys }: AuthHooksDependencies): AuthHooks {
  // The password fallback still works without passkeys, but losing the last one must be
  // a deliberate choice.
  async function guardLastPasskey(ctx: SessionContext, body: unknown): Promise<void> {
    const request = deletePasskeyRequestSchema.safeParse(body)
    if (!request.success || request.data.confirmLastPasskey) {
      return
    }
    const session = await getSessionFromCtx(ctx)
    if (!session) {
      return
    }
    if ((await passkeys.countForUser(session.user.id)) <= LAST_PASSKEY_COUNT) {
      throw new APIError("CONFLICT", LAST_PASSKEY_CONFIRMATION_REQUIRED)
    }
  }

  return {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path === AUTH_ENDPOINT.changePassword) {
        return revokingOtherSessions(ctx.body)
      }
      if (ctx.path === AUTH_ENDPOINT.passkeyDelete) {
        await guardLastPasskey(ctx, ctx.body)
      }
    }),
    after: createAuthMiddleware(async (ctx) => {
      const entry = toAuthAuditEntry({
        path: ctx.path,
        body: ctx.body,
        returned: ctx.context.returned,
        failed: isAPIError(ctx.context.returned),
        signedInUserId: ctx.context.newSession?.user.id,
      })
      if (entry) {
        await auditLog.record(entry)
      }
    }),
  }
}
