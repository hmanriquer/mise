import { z } from "zod"
import {
  type AuthGateway,
  PASSKEY_REGISTRATION_FAILURE,
  SESSION_STATE,
  type SessionCheck,
  SIGN_IN_FAILURE,
  type SignInFailure,
  type SignInResult,
} from "../types/auth-gateway"
import type { MiseAuthClient } from "../types/mise-auth-client"
import { type AuthErrorLike, toPasskeyFailure, toPasswordFailure } from "./to-sign-in-failure"

const sessionResponseSchema = z
  .object({ user: z.object({ name: z.string(), email: z.string() }) })
  .nullable()

type AuthCallResult = { error: AuthErrorLike | null }

const UNREACHABLE: SessionCheck = { state: SESSION_STATE.unreachable }

// A thrown fetch means the network or the Worker never answered.
async function toSignInResult(
  call: () => Promise<AuthCallResult>,
  toFailure: (error: AuthErrorLike) => SignInFailure,
): Promise<SignInResult> {
  try {
    const { error } = await call()
    return error === null ? { ok: true } : { ok: false, failure: toFailure(error) }
  } catch {
    return { ok: false, failure: SIGN_IN_FAILURE.unreachable }
  }
}

export function createBetterAuthGateway(client: MiseAuthClient): AuthGateway {
  return {
    async checkSession() {
      try {
        const { data, error } = await client.getSession()
        if (error !== null) {
          return UNREACHABLE
        }
        const session = sessionResponseSchema.parse(data)
        return session === null
          ? { state: SESSION_STATE.unauthenticated }
          : { state: SESSION_STATE.authenticated, owner: session.user }
      } catch {
        return UNREACHABLE
      }
    },
    signInWithPasskey: () => toSignInResult(() => client.signIn.passkey(), toPasskeyFailure),
    async canAutofillPasskey() {
      if (typeof PublicKeyCredential === "undefined") {
        return false
      }
      return (await PublicKeyCredential.isConditionalMediationAvailable?.()) ?? false
    },
    signInWithPasskeyAutofill: () =>
      toSignInResult(() => client.signIn.passkey({ autoFill: true }), toPasskeyFailure),
    signInWithPassword: (credentials) =>
      toSignInResult(() => client.signIn.email(credentials), toPasswordFailure),
    async addPasskey(name) {
      try {
        const result = await client.passkey.addPasskey({ name })
        return result?.error
          ? { ok: false, failure: PASSKEY_REGISTRATION_FAILURE.failed }
          : { ok: true }
      } catch {
        return { ok: false, failure: PASSKEY_REGISTRATION_FAILURE.failed }
      }
    },
    async signOut() {
      await client.signOut()
    },
  }
}
