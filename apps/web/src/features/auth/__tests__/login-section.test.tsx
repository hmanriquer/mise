import { screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"
import { HOME_COPY } from "@/features/home"
import { ROUTES } from "@/features/shared"
import { buildOwner, createFakeAuthGateway, createTestDeviceAuthMemory } from "@/test/fakes"
import { renderApp } from "@/test/render-app"
import { AUTH_COPY, SIGN_IN_FAILURE_COPY } from "../constants/copy"
import { SIGN_IN_FAILURE, type SignInFailure } from "../types/auth-gateway"

const PASSWORD_LOGIN_PATH = `${ROUTES.login}?password=1`
const OWNER = buildOwner()

function failingWith(failure: SignInFailure) {
  return vi.fn(async () => ({ ok: false as const, failure }))
}

async function submitPassword(email: string, password: string) {
  const user = userEvent.setup()
  await user.type(await screen.findByLabelText(AUTH_COPY.password.email), email)
  await user.type(screen.getByLabelText(AUTH_COPY.password.password), password)
  await user.click(screen.getByRole("button", { name: AUTH_COPY.password.submit }))
}

describe("LoginSection", () => {
  it("puts the passkey first, with the password as a secondary option", async () => {
    renderApp({ initialPath: ROUTES.login })

    expect(await screen.findByRole("button", { name: AUTH_COPY.passkey.signIn })).toBeVisible()
    expect(screen.getByRole("button", { name: AUTH_COPY.passkey.usePassword })).toBeVisible()
    expect(screen.queryByLabelText(AUTH_COPY.password.password)).not.toBeInTheDocument()
  })

  it("lands on Inicio after a passkey sign-in and remembers this device has a passkey", async () => {
    const { router, memory, gateway } = renderApp({ initialPath: ROUTES.login })

    await userEvent
      .setup()
      .click(await screen.findByRole("button", { name: AUTH_COPY.passkey.signIn }))

    expect(
      await screen.findByRole("heading", { level: 1, name: HOME_COPY.greeting(OWNER.name) }),
    ).toBeVisible()
    expect(router.state.location.pathname).toBe(ROUTES.home)
    expect(gateway.signInWithPasskey).toHaveBeenCalledTimes(1)
    expect(memory.hasLocalPasskey()).toBe(true)
  })

  it("keeps 'Usar contraseña' after a cancelled passkey prompt, and it opens the form", async () => {
    const memory = createTestDeviceAuthMemory()
    memory.rememberLocalPasskey()
    const gateway = createFakeAuthGateway({
      signInWithPasskey: failingWith(SIGN_IN_FAILURE.passkeyFailed),
    })
    renderApp({ initialPath: ROUTES.login, gateway, memory })
    const user = userEvent.setup()

    await user.click(await screen.findByRole("button", { name: AUTH_COPY.passkey.signIn }))

    const alert = await screen.findByRole("alert")
    expect(
      within(alert).getByText(SIGN_IN_FAILURE_COPY[SIGN_IN_FAILURE.passkeyFailed]),
    ).toBeVisible()
    await user.click(screen.getByRole("button", { name: AUTH_COPY.passkey.usePassword }))
    expect(await screen.findByLabelText(AUTH_COPY.password.email)).toBeVisible()
  })

  it("says this device has no passkey when it never registered one", async () => {
    const gateway = createFakeAuthGateway({
      signInWithPasskey: failingWith(SIGN_IN_FAILURE.passkeyFailed),
    })
    renderApp({ initialPath: ROUTES.login, gateway })

    await userEvent
      .setup()
      .click(await screen.findByRole("button", { name: AUTH_COPY.passkey.signIn }))

    expect(await screen.findByText(SIGN_IN_FAILURE_COPY[SIGN_IN_FAILURE.noPasskey])).toBeVisible()
  })

  it("shows the error on a wrong password without clearing the email", async () => {
    const gateway = createFakeAuthGateway({
      signInWithPassword: failingWith(SIGN_IN_FAILURE.invalidCredentials),
    })
    renderApp({ initialPath: PASSWORD_LOGIN_PATH, gateway })

    await submitPassword(OWNER.email, "contraseña-equivocada")

    expect(
      await screen.findByText(SIGN_IN_FAILURE_COPY[SIGN_IN_FAILURE.invalidCredentials]),
    ).toBeVisible()
    expect(screen.getByLabelText(AUTH_COPY.password.email)).toHaveValue(OWNER.email)
    expect(gateway.signInWithPassword).toHaveBeenCalledWith({
      email: OWNER.email,
      password: "contraseña-equivocada",
    })
  })

  it("tells the owner to wait when sign-in is rate limited", async () => {
    const gateway = createFakeAuthGateway({
      signInWithPassword: failingWith(SIGN_IN_FAILURE.rateLimited),
    })
    renderApp({ initialPath: PASSWORD_LOGIN_PATH, gateway })

    await submitPassword(OWNER.email, "otra-contraseña-más")

    expect(await screen.findByText(SIGN_IN_FAILURE_COPY[SIGN_IN_FAILURE.rateLimited])).toBeVisible()
  })

  it("validates the form before calling the server", async () => {
    const { gateway } = renderApp({ initialPath: PASSWORD_LOGIN_PATH })
    const user = userEvent.setup()

    await user.click(await screen.findByRole("button", { name: AUTH_COPY.password.submit }))

    expect(await screen.findByText(AUTH_COPY.password.invalidEmail)).toBeVisible()
    expect(screen.getByText(AUTH_COPY.password.missingPassword)).toBeVisible()
    expect(gateway.signInWithPassword).not.toHaveBeenCalled()
  })

  it("asks to register a passkey after a password sign-in on a device without one", async () => {
    const { router } = renderApp({ initialPath: PASSWORD_LOGIN_PATH })

    await submitPassword(OWNER.email, "una-contraseña-larga")

    expect(
      await screen.findByRole("dialog", { name: AUTH_COPY.registerPasskey.title }),
    ).toBeVisible()
    expect(router.state.location.pathname).toBe(ROUTES.home)
  })
})
