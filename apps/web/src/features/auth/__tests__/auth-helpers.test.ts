import { describe, expect, it } from "vitest"
import { buildOwner, createTestDeviceAuthMemory } from "@/test/fakes"
import { ownerInitial } from "../helpers/owner-initial"
import { resolveShellAccess, SHELL_ACCESS } from "../helpers/resolve-shell-access"
import {
  refinePasskeyFailure,
  toPasskeyFailure,
  toPasswordFailure,
} from "../helpers/to-sign-in-failure"
import { SESSION_STATE, SIGN_IN_FAILURE } from "../types/auth-gateway"

const HTTP_BAD_REQUEST = 400
const HTTP_UNAUTHORIZED = 401
const HTTP_TOO_MANY_REQUESTS = 429
const HTTP_SERVER_ERROR = 500

describe("sign-in failure mapping", () => {
  it("maps password errors to what the owner can act on", () => {
    expect(toPasswordFailure({ status: HTTP_UNAUTHORIZED })).toBe(
      SIGN_IN_FAILURE.invalidCredentials,
    )
    expect(toPasswordFailure({ status: HTTP_BAD_REQUEST })).toBe(SIGN_IN_FAILURE.invalidCredentials)
    expect(toPasswordFailure({ status: HTTP_TOO_MANY_REQUESTS })).toBe(SIGN_IN_FAILURE.rateLimited)
    expect(toPasswordFailure({ status: HTTP_SERVER_ERROR })).toBe(SIGN_IN_FAILURE.unreachable)
  })

  it("maps passkey errors, telling a missing passkey apart only when the server says so", () => {
    expect(toPasskeyFailure({ code: "PASSKEY_NOT_FOUND" })).toBe(SIGN_IN_FAILURE.noPasskey)
    expect(toPasskeyFailure({ code: "AUTH_CANCELLED" })).toBe(SIGN_IN_FAILURE.passkeyFailed)
    expect(toPasskeyFailure({ status: HTTP_TOO_MANY_REQUESTS })).toBe(SIGN_IN_FAILURE.rateLimited)
  })

  it("explains a failed ceremony as 'no passkey here' when this device never had one", () => {
    expect(refinePasskeyFailure(SIGN_IN_FAILURE.passkeyFailed, false)).toBe(
      SIGN_IN_FAILURE.noPasskey,
    )
    expect(refinePasskeyFailure(SIGN_IN_FAILURE.passkeyFailed, true)).toBe(
      SIGN_IN_FAILURE.passkeyFailed,
    )
    expect(refinePasskeyFailure(SIGN_IN_FAILURE.rateLimited, false)).toBe(
      SIGN_IN_FAILURE.rateLimited,
    )
  })
})

describe("resolveShellAccess", () => {
  const owner = buildOwner()
  const authenticated = { state: SESSION_STATE.authenticated, owner } as const
  const unauthenticated = { state: SESSION_STATE.unauthenticated } as const
  const unreachable = { state: SESSION_STATE.unreachable } as const

  it("opens the shell for a live session", () => {
    expect(resolveShellAccess(authenticated, null)).toEqual({ kind: SHELL_ACCESS.signedIn, owner })
  })

  it("requires sign-in on a device that was never signed in", () => {
    expect(resolveShellAccess(unauthenticated, null).kind).toBe(SHELL_ACCESS.signInRequired)
    expect(resolveShellAccess(unreachable, null).kind).toBe(SHELL_ACCESS.signInRequired)
  })

  it("opens offline, or with an expired session, when this device was signed in before", () => {
    expect(resolveShellAccess(unreachable, owner)).toEqual({ kind: SHELL_ACCESS.offline, owner })
    expect(resolveShellAccess(unauthenticated, owner)).toEqual({
      kind: SHELL_ACCESS.sessionExpired,
      owner,
    })
  })
})

describe("local device auth memory", () => {
  it("remembers and forgets the signed-in owner", () => {
    const memory = createTestDeviceAuthMemory()
    const owner = buildOwner()

    expect(memory.readSignedInOwner()).toBeNull()
    memory.rememberSignedInOwner(owner)
    expect(memory.readSignedInOwner()).toEqual(owner)
    memory.forgetSignedInOwner()
    expect(memory.readSignedInOwner()).toBeNull()
  })

  it("tracks the local passkey and the prompt dismissal separately", () => {
    const memory = createTestDeviceAuthMemory()

    memory.dismissPasskeyPrompt()
    expect(memory.isPasskeyPromptDismissed()).toBe(true)
    memory.resetPasskeyPrompt()
    expect(memory.isPasskeyPromptDismissed()).toBe(false)
    expect(memory.hasLocalPasskey()).toBe(false)
    memory.rememberLocalPasskey()
    expect(memory.hasLocalPasskey()).toBe(true)
  })
})

describe("ownerInitial", () => {
  it("uses the first letter of the name", () => {
    expect(ownerInitial("… ejemplo")).toBe("E")
    expect(ownerInitial("Ángela")).toBe("Á")
  })
})
