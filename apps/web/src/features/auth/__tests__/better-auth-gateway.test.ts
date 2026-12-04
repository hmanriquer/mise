import { describe, expect, it, vi } from "vitest"
import { buildOwner } from "@/test/fakes"
import { createBetterAuthGateway } from "../helpers/create-better-auth-gateway"
import { PASSKEY_REGISTRATION_FAILURE, SESSION_STATE, SIGN_IN_FAILURE } from "../types/auth-gateway"
import type { MiseAuthClient } from "../types/mise-auth-client"

const HTTP_UNAUTHORIZED = 401
const HTTP_TOO_MANY_REQUESTS = 429
const NO_ERROR = { error: null }
const ADDED_PASSKEY_ID = "pk-1"

function networkDown(): Promise<never> {
  return Promise.reject(new TypeError("Failed to fetch"))
}

// Only the calls the gateway makes; the real client is never loaded in unit tests.
function fakeClient(overrides: Record<string, unknown>): MiseAuthClient {
  return {
    getSession: vi.fn(async () => ({ data: null, error: null })),
    signIn: { passkey: vi.fn(async () => NO_ERROR), email: vi.fn(async () => NO_ERROR) },
    passkey: { addPasskey: vi.fn(async () => ({ data: { id: ADDED_PASSKEY_ID }, error: null })) },
    signOut: vi.fn(async () => NO_ERROR),
    ...overrides,
  } as unknown as MiseAuthClient
}

describe("createBetterAuthGateway", () => {
  it("reports the signed-in owner, or no session", async () => {
    const owner = buildOwner()
    const signedIn = fakeClient({
      getSession: async () => ({ data: { user: { id: "u1", ...owner } }, error: null }),
    })

    expect(await createBetterAuthGateway(signedIn).checkSession()).toEqual({
      state: SESSION_STATE.authenticated,
      owner,
    })
    expect(await createBetterAuthGateway(fakeClient({})).checkSession()).toEqual({
      state: SESSION_STATE.unauthenticated,
    })
  })

  it("treats a network failure or a server error as unreachable, never as signed out", async () => {
    const down = fakeClient({ getSession: networkDown })
    const failing = fakeClient({ getSession: async () => ({ data: null, error: { status: 503 } }) })

    expect(await createBetterAuthGateway(down).checkSession()).toEqual({
      state: SESSION_STATE.unreachable,
    })
    expect(await createBetterAuthGateway(failing).checkSession()).toEqual({
      state: SESSION_STATE.unreachable,
    })
  })

  it("maps sign-in errors and network failures to sign-in failures", async () => {
    const gateway = createBetterAuthGateway(
      fakeClient({
        signIn: {
          passkey: async () => ({ error: { code: "AUTH_CANCELLED", status: 400 } }),
          email: async () => ({ error: { status: HTTP_TOO_MANY_REQUESTS } }),
        },
      }),
    )
    const offline = createBetterAuthGateway(
      fakeClient({ signIn: { passkey: networkDown, email: networkDown } }),
    )
    const credentials = { email: "correo@ejemplo.com", password: "incorrecta" }

    expect(await gateway.signInWithPasskey()).toEqual({
      ok: false,
      failure: SIGN_IN_FAILURE.passkeyFailed,
    })
    expect(await gateway.signInWithPassword(credentials)).toEqual({
      ok: false,
      failure: SIGN_IN_FAILURE.rateLimited,
    })
    expect(await offline.signInWithPassword(credentials)).toEqual({
      ok: false,
      failure: SIGN_IN_FAILURE.unreachable,
    })
  })

  it("signs in with the password and starts passkey autofill", async () => {
    const client = fakeClient({})
    const gateway = createBetterAuthGateway(client)

    expect(await gateway.signInWithPassword({ email: "a@b.mx", password: "x" })).toEqual({
      ok: true,
    })
    await gateway.signInWithPasskeyAutofill()

    expect(client.signIn.email).toHaveBeenCalledWith({ email: "a@b.mx", password: "x" })
    expect(client.signIn.passkey).toHaveBeenCalledWith({ autoFill: true })
  })

  it("registers a passkey under the device name and reports failures", async () => {
    const client = fakeClient({})
    const rejected = fakeClient({
      passkey: { addPasskey: async () => ({ error: { status: HTTP_UNAUTHORIZED } }) },
    })

    expect(await createBetterAuthGateway(client).addPasskey("Dispositivo A · Mostrador")).toEqual({
      ok: true,
      passkeyId: ADDED_PASSKEY_ID,
    })
    expect(client.passkey.addPasskey).toHaveBeenCalledWith({ name: "Dispositivo A · Mostrador" })
    expect(await createBetterAuthGateway(rejected).addPasskey("Tableta")).toEqual({
      ok: false,
      failure: PASSKEY_REGISTRATION_FAILURE.failed,
    })
  })
})
