import { screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { OWNER_PASSWORD_MIN_LENGTH } from "@workspace/contracts"
import { toast } from "sonner"
import { afterEach, describe, expect, it, vi } from "vitest"
import { type PasskeySummary, SECURITY_COPY } from "@/features/auth"
import { ROUTES } from "@/features/shared"
import { createFakeAuthGateway, FAKE_PASSKEY_ID } from "@/test/fakes"
import { SETTINGS_SECTION } from "../constants/settings-sections"
import { createFakeSettingsApi } from "./support/fake-settings-api"
import { renderSettings } from "./support/render-settings"
import { NOVEMBER_THIRD } from "./support/settings-fixtures"

const PASSKEYS = SECURITY_COPY.passkeys
const REVOKE = SECURITY_COPY.revokeDialog
const PASSWORD = SECURITY_COPY.password
const STRONG_PASSWORD = "x".repeat(OWNER_PASSWORD_MIN_LENGTH)

function buildPasskey(overrides: Partial<PasskeySummary> = {}): PasskeySummary {
  return {
    id: "pk-pc",
    name: "PC Mostrador",
    aaguid: null,
    createdAt: NOVEMBER_THIRD,
    ...overrides,
  }
}

function setup(passkeys: PasskeySummary[], overrides = {}) {
  let stored = passkeys
  const gateway = createFakeAuthGateway({
    listPasskeys: vi.fn(async () => stored),
    deletePasskey: vi.fn(async (id: string) => {
      stored = stored.filter((passkey) => passkey.id !== id)
    }),
    ...overrides,
  })
  const api = createFakeSettingsApi()
  const rendered = renderSettings({
    api,
    section: SETTINGS_SECTION.security,
    gateway,
  })
  return { ...rendered, api, gateway, user: userEvent.setup() }
}

async function openRevokeDialog(user: ReturnType<typeof userEvent.setup>, name: string) {
  await user.click(await screen.findByRole("button", { name: PASSKEYS.revokeNamed(name) }))
  return within(await screen.findByRole("alertdialog", { name: REVOKE.title(name) }))
}

async function fillPassword(user: ReturnType<typeof userEvent.setup>, next: string, again: string) {
  await user.type(await screen.findByLabelText(PASSWORD.current), "contraseña-vieja")
  await user.type(screen.getByLabelText(PASSWORD.next), next)
  await user.type(screen.getByLabelText(PASSWORD.confirm), again)
  await user.click(screen.getByRole("button", { name: PASSWORD.submit }))
}

afterEach(() => {
  toast.dismiss()
})

describe("Seguridad: passkeys", () => {
  it("lists the owner's passkeys", async () => {
    setup([buildPasskey(), buildPasskey({ id: "pk-tablet", name: null })])

    expect(await screen.findByRole("cell", { name: "PC Mostrador" })).toBeInTheDocument()
    expect(screen.getByText(PASSKEYS.unnamed)).toBeInTheDocument()
    expect(screen.getAllByText("3 de noviembre de 2026")).toHaveLength(2)
  })

  it("revokes one of several passkeys without the last-passkey warning", async () => {
    const { gateway, user } = setup([
      buildPasskey(),
      buildPasskey({ id: "pk-tablet", name: "Tablet" }),
    ])

    const dialog = await openRevokeDialog(user, "Tablet")
    expect(dialog.queryByText(REVOKE.lastPasskeyWarning)).toBeNull()
    await user.click(dialog.getByRole("button", { name: REVOKE.confirm }))

    expect(await screen.findByText(REVOKE.revoked)).toBeInTheDocument()
    expect(gateway.deletePasskey).toHaveBeenCalledWith("pk-tablet", { confirmLastPasskey: false })
    expect(screen.queryByRole("cell", { name: "Tablet" })).toBeNull()
  })

  it("warns before revoking the last passkey and confirms it explicitly", async () => {
    const { gateway, user } = setup([buildPasskey()])

    const dialog = await openRevokeDialog(user, "PC Mostrador")
    expect(dialog.getByText(REVOKE.lastPasskeyWarning)).toBeInTheDocument()
    await user.click(dialog.getByRole("button", { name: REVOKE.confirm }))

    expect(await screen.findByText(PASSKEYS.empty)).toBeInTheDocument()
    expect(gateway.deletePasskey).toHaveBeenCalledWith("pk-pc", { confirmLastPasskey: true })
  })

  it("adds a passkey on this device and marks it", async () => {
    let stored: PasskeySummary[] = []
    const { user } = setup([], {
      listPasskeys: vi.fn(async () => stored),
      addPasskey: vi.fn(async () => {
        stored = [buildPasskey({ id: FAKE_PASSKEY_ID, name: "Dispositivo A · Mostrador" })]
        return { ok: true, passkeyId: FAKE_PASSKEY_ID } as const
      }),
    })

    await user.click(await screen.findByRole("button", { name: PASSKEYS.add }))

    const row = await screen.findByRole("row", { name: /Dispositivo A · Mostrador/ })
    expect(within(row).getByText(PASSKEYS.current)).toBeInTheDocument()
  })
})

describe("Seguridad: contraseña", () => {
  it("rejects a new password shorter than the minimum", async () => {
    const { gateway, user } = setup([])

    await fillPassword(user, "corta", "corta")

    expect(await screen.findByText(PASSWORD.tooShort)).toBeInTheDocument()
    expect(gateway.changePassword).not.toHaveBeenCalled()
  })

  it("rejects a confirmation that does not match", async () => {
    const { gateway, user } = setup([])

    await fillPassword(user, STRONG_PASSWORD, `${STRONG_PASSWORD}!`)

    expect(await screen.findByText(PASSWORD.mismatch)).toBeInTheDocument()
    expect(gateway.changePassword).not.toHaveBeenCalled()
  })

  it("says when the current password is wrong", async () => {
    const { user } = setup([], {
      changePassword: vi.fn(
        async () => ({ ok: false, failure: "wrong_current_password" }) as const,
      ),
    })

    await fillPassword(user, STRONG_PASSWORD, STRONG_PASSWORD)

    expect(await screen.findByText(PASSWORD.wrongCurrent)).toBeInTheDocument()
  })

  it("changes the password and clears the form", async () => {
    const { gateway, user } = setup([])

    await fillPassword(user, STRONG_PASSWORD, STRONG_PASSWORD)

    expect(await screen.findByText(PASSWORD.changed)).toBeInTheDocument()
    expect(gateway.changePassword).toHaveBeenCalledWith(
      expect.objectContaining({
        currentPassword: "contraseña-vieja",
        newPassword: STRONG_PASSWORD,
      }),
    )
    expect(screen.getByLabelText(PASSWORD.next)).toHaveValue("")
  })
})

describe("Seguridad: sesiones", () => {
  it("closes every session after confirming, and goes to the login", async () => {
    const { api, router, memory, user } = setup([])
    const SESSIONS = SECURITY_COPY.sessions

    await user.click(await screen.findByRole("button", { name: SESSIONS.closeAll }))
    const dialog = within(await screen.findByRole("alertdialog", { name: SESSIONS.dialogTitle }))
    await user.click(dialog.getByRole("button", { name: SESSIONS.confirm }))

    await expect.poll(() => router.state.location.pathname).toBe(ROUTES.login)
    expect(api.requests("POST").map((request) => request.path)).toEqual(["/auth/revoke-all"])
    expect(memory.readSignedInOwner()).toBeNull()
  })
})
