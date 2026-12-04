import type { EnumValue } from "@workspace/contracts"
import type { PasskeySummary } from "./passkey-summary"
import type { PasswordChange } from "./password-change"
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

export type PasskeyRegistrationResult =
  | { ok: true; passkeyId: string }
  | { ok: false; failure: PasskeyRegistrationFailure }

export const PASSWORD_CHANGE_FAILURE = {
  wrongCurrentPassword: "wrong_current_password",
  failed: "failed",
} as const

export type PasswordChangeFailure = EnumValue<typeof PASSWORD_CHANGE_FAILURE>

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
  addPasskey(name: string): Promise<PasskeyRegistrationResult>
  signOut(): Promise<void>
  // Ajustes → Seguridad. These reject when Better Auth refuses or cannot be reached.
  listPasskeys(): Promise<PasskeySummary[]>
  renamePasskey(id: string, name: string): Promise<void>
  // The server refuses to delete the last passkey unless `confirmLastPasskey` says so.
  deletePasskey(id: string, options: { confirmLastPasskey: boolean }): Promise<void>
  // Better Auth signs every other session out (the API forces it).
  changePassword(change: PasswordChange): Promise<AuthResult<PasswordChangeFailure>>
}
