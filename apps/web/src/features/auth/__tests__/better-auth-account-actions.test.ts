import { describe, expect, it, vi } from "vitest"
import { createBetterAuthAccountActions } from "../helpers/create-better-auth-account-actions"
import { PASSWORD_CHANGE_FAILURE } from "../types/auth-gateway"
import type { MiseAuthClient } from "../types/mise-auth-client"

const CREATED_AT = "2026-11-12T18:30:00.000Z"
const HTTP_CONFLICT = 409
const PASSWORDS = { currentPassword: "contraseña-vieja-1", newPassword: "contraseña-nueva-12" }

// Only the calls the account actions make; the real client is never loaded in unit tests.
function fakeClient(overrides: Record<string, unknown>): MiseAuthClient {
  return {
    passkey: {
      listUserPasskeys: vi.fn(async () => ({
        data: [
          { id: "pk-1", name: null, aaguid: undefined, createdAt: CREATED_AT, publicKey: "x" },
        ],
        error: null,
      })),
      updatePasskey: vi.fn(async () => ({ data: {}, error: null })),
    },
    $fetch: vi.fn(async () => ({ data: {}, error: null })),
    changePassword: vi.fn(async () => ({ data: {}, error: null })),
    ...overrides,
  } as unknown as MiseAuthClient
}

describe("createBetterAuthAccountActions", () => {
  it("lists passkeys without their key material", async () => {
    const actions = createBetterAuthAccountActions(fakeClient({}))

    expect(await actions.listPasskeys()).toEqual([
      { id: "pk-1", name: null, aaguid: null, createdAt: Date.parse(CREATED_AT) },
    ])
  })

  it("renames a passkey and rejects when Better Auth answers an error", async () => {
    const client = fakeClient({})
    const failing = fakeClient({
      passkey: { updatePasskey: async () => ({ data: null, error: { status: HTTP_CONFLICT } }) },
    })

    await createBetterAuthAccountActions(client).renamePasskey("pk-1", "Caja")

    expect(client.passkey.updatePasskey).toHaveBeenCalledWith({ id: "pk-1", name: "Caja" })
    await expect(
      createBetterAuthAccountActions(failing).renamePasskey("pk-1", "Caja"),
    ).rejects.toThrow()
  })

  it("sends the last-passkey confirmation with the delete", async () => {
    const client = fakeClient({})

    await createBetterAuthAccountActions(client).deletePasskey("pk-1", { confirmLastPasskey: true })

    expect(client.$fetch).toHaveBeenCalledWith("/passkey/delete-passkey", {
      method: "POST",
      body: { id: "pk-1", confirmLastPasskey: true },
    })
  })

  it("changes the password and closes the other sessions", async () => {
    const client = fakeClient({})

    expect(await createBetterAuthAccountActions(client).changePassword(PASSWORDS)).toEqual({
      ok: true,
    })
    expect(client.changePassword).toHaveBeenCalledWith({ ...PASSWORDS, revokeOtherSessions: true })
  })

  it("tells a wrong current password apart from any other failure", async () => {
    const wrong = fakeClient({
      changePassword: async () => ({
        data: null,
        error: { code: "INVALID_PASSWORD", status: 400 },
      }),
    })
    const offline = fakeClient({
      changePassword: () => Promise.reject(new TypeError("Failed to fetch")),
    })

    expect(await createBetterAuthAccountActions(wrong).changePassword(PASSWORDS)).toEqual({
      ok: false,
      failure: PASSWORD_CHANGE_FAILURE.wrongCurrentPassword,
    })
    expect(await createBetterAuthAccountActions(offline).changePassword(PASSWORDS)).toEqual({
      ok: false,
      failure: PASSWORD_CHANGE_FAILURE.failed,
    })
  })
})
