import type { EnumValue } from "@workspace/contracts"
import type { PasswordCredentials } from "./password-credentials"

export const SIGN_IN_FAILURE = {
  passkeyFailed: "passkey_failed",
  noPasskey: "no_passkey",
  invalidCredentials: "invalid_credentials",
  rateLimited: "rate_limited",
  unreachable: "unreachable",
} as const

export type SignInFailure = EnumValue<typeof SIGN_IN_FAILURE>

export type AuthResult<Failure> = { ok: true } | { ok: false; failure: Failure }

export type SignInResult = AuthResult<SignInFailure>

export const PASSKEY_REGISTRATION_FAILURE = {
  failed: "failed",
} as const

export type PasskeyRegistrationFailure = EnumValue<typeof PASSKEY_REGISTRATION_FAILURE>

export interface OwnerProfile {
  name: string
  email: string
}

export const SESSION_STATE = {
  authenticated: "authenticated",
  unauthenticated: "unauthenticated",
  // No answer from the server, so the session may still be valid.
  unreachable: "unreachable",
} as const

export type SessionCheck =
  | { state: typeof SESSION_STATE.authenticated; owner: OwnerProfile }
  | { state: typeof SESSION_STATE.unauthenticated }
  | { state: typeof SESSION_STATE.unreachable }

// Everything the UI needs from Better Auth, so components never touch the concrete client.
export interface AuthGateway {
  checkSession(): Promise<SessionCheck>
  signInWithPasskey(): Promise<SignInResult>
  canAutofillPasskey(): Promise<boolean>
  // Conditional UI: resolves when the owner picks a passkey from the email field's autofill.
  signInWithPasskeyAutofill(): Promise<SignInResult>
  signInWithPassword(credentials: PasswordCredentials): Promise<SignInResult>
  addPasskey(name: string): Promise<AuthResult<PasskeyRegistrationFailure>>
  signOut(): Promise<void>
}
