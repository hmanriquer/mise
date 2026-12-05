import type { EnumValue } from "@workspace/contracts"
import { type OwnerProfile, SESSION_STATE, type SessionCheck } from "../types/auth-gateway"

export const SHELL_ACCESS = {
  signedIn: "signed_in",
  // No network to check with; the device was signed in before, so selling goes on.
  offline: "offline",
  // The server answered that the session is gone; selling goes on, syncing waits.
  sessionExpired: "session_expired",
  signInRequired: "sign_in_required",
} as const

export type ShellAccessKind = EnumValue<typeof SHELL_ACCESS>

export type ShellAccess =
  | { kind: typeof SHELL_ACCESS.signedIn; owner: OwnerProfile }
  | { kind: typeof SHELL_ACCESS.offline; owner: OwnerProfile }
  | { kind: typeof SHELL_ACCESS.sessionExpired; owner: OwnerProfile }
  | { kind: typeof SHELL_ACCESS.signInRequired }

export function resolveShellAccess(
  check: SessionCheck,
  rememberedOwner: OwnerProfile | null,
): ShellAccess {
  if (check.state === SESSION_STATE.authenticated) {
    return { kind: SHELL_ACCESS.signedIn, owner: check.owner }
  }
  if (rememberedOwner === null) {
    return { kind: SHELL_ACCESS.signInRequired }
  }
  if (check.state === SESSION_STATE.unreachable) {
    return { kind: SHELL_ACCESS.offline, owner: rememberedOwner }
  }
  return { kind: SHELL_ACCESS.sessionExpired, owner: rememberedOwner }
}
