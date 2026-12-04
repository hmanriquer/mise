import { type DeletePasskeyRequest, LAST_PASSKEY_CONFIRMATION_FIELD } from "@workspace/contracts"
import {
  type AuthGateway,
  PASSKEY_REGISTRATION_FAILURE,
  PASSWORD_CHANGE_FAILURE,
  type PasswordChangeFailure,
} from "../types/auth-gateway"
import type { MiseAuthClient } from "../types/mise-auth-client"
import { passkeyListSchema } from "../types/passkey-summary"
import type { AuthErrorLike } from "./to-sign-in-failure"

// Mise's own field on Better Auth's endpoint (the API's last-passkey guard reads it).
const DELETE_PASSKEY_PATH = "/passkey/delete-passkey"
const POST = "POST"
const INVALID_PASSWORD_CODE = "INVALID_PASSWORD"

type AuthCall<Data> = { data: Data | null; error: AuthErrorLike | null }

// Better Auth answers errors as data; the account screens want a rejected promise instead.
async function dataOf<Data>(call: Promise<AuthCall<Data>>): Promise<Data | null> {
  const { data, error } = await call
  if (error !== null) {
    throw new Error(error.code ?? String(error.status))
  }
  return data
}

function toPasswordChangeFailure(error: AuthErrorLike): PasswordChangeFailure {
  return error.code === INVALID_PASSWORD_CODE
    ? PASSWORD_CHANGE_FAILURE.wrongCurrentPassword
    : PASSWORD_CHANGE_FAILURE.failed
}

type AccountActions = Pick<
  AuthGateway,
  "addPasskey" | "listPasskeys" | "renamePasskey" | "deletePasskey" | "changePassword"
>

// Passkey management and the recovery password, over the Better Auth client.
export function createBetterAuthAccountActions(client: MiseAuthClient): AccountActions {
  return {
    async addPasskey(name) {
      try {
        const passkey = await dataOf(client.passkey.addPasskey({ name }))
        return passkey === null
          ? { ok: false, failure: PASSKEY_REGISTRATION_FAILURE.failed }
          : { ok: true, passkeyId: passkey.id }
      } catch {
        return { ok: false, failure: PASSKEY_REGISTRATION_FAILURE.failed }
      }
    },
    async listPasskeys() {
      return passkeyListSchema.parse((await dataOf(client.passkey.listUserPasskeys())) ?? [])
    },
    async renamePasskey(id, name) {
      await dataOf(client.passkey.updatePasskey({ id, name }))
    },
    async deletePasskey(id, { confirmLastPasskey }) {
      const body: DeletePasskeyRequest = {
        id,
        [LAST_PASSKEY_CONFIRMATION_FIELD]: confirmLastPasskey,
      }
      await dataOf(client.$fetch(DELETE_PASSKEY_PATH, { method: POST, body }))
    },
    async changePassword({ currentPassword, newPassword }) {
      try {
        const { error } = await client.changePassword({
          currentPassword,
          newPassword,
          revokeOtherSessions: true,
        })
        return error === null
          ? { ok: true }
          : { ok: false, failure: toPasswordChangeFailure(error) }
      } catch {
        return { ok: false, failure: PASSWORD_CHANGE_FAILURE.failed }
      }
    },
  }
}
