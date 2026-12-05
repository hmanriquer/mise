import { SIGN_IN_FAILURE, type SignInFailure } from "../types/auth-gateway"

// The parts of a Better Auth error the UI may react to; never its message.
export interface AuthErrorLike {
  status?: number
  code?: string
}

const HTTP_BAD_REQUEST = 400
const HTTP_UNAUTHORIZED = 401
const HTTP_TOO_MANY_REQUESTS = 429
const PASSKEY_NOT_FOUND_CODE = "PASSKEY_NOT_FOUND"
const CREDENTIAL_REJECTED_STATUSES: readonly number[] = [HTTP_BAD_REQUEST, HTTP_UNAUTHORIZED]

export function toPasswordFailure(error: AuthErrorLike): SignInFailure {
  if (error.status === HTTP_TOO_MANY_REQUESTS) {
    return SIGN_IN_FAILURE.rateLimited
  }
  if (error.status !== undefined && CREDENTIAL_REJECTED_STATUSES.includes(error.status)) {
    return SIGN_IN_FAILURE.invalidCredentials
  }
  return SIGN_IN_FAILURE.unreachable
}

export function toPasskeyFailure(error: AuthErrorLike): SignInFailure {
  if (error.status === HTTP_TOO_MANY_REQUESTS) {
    return SIGN_IN_FAILURE.rateLimited
  }
  if (error.code === PASSKEY_NOT_FOUND_CODE) {
    return SIGN_IN_FAILURE.noPasskey
  }
  return SIGN_IN_FAILURE.passkeyFailed
}

// A cancelled prompt and "no passkey here" look the same to WebAuthn, so the device's own
// memory of having a passkey decides which message helps more.
export function refinePasskeyFailure(
  failure: SignInFailure,
  hasLocalPasskey: boolean,
): SignInFailure {
  if (failure === SIGN_IN_FAILURE.passkeyFailed && !hasLocalPasskey) {
    return SIGN_IN_FAILURE.noPasskey
  }
  return failure
}
