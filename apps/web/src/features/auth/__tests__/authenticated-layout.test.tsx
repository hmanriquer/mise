import { screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"
import { HOME_COPY } from "@/features/home"
import {
  createDeviceStatusStores,
  OFFLINE_PERSISTED_QUERY,
  ROUTES,
  SHARED_COPY,
} from "@/features/shared"
import { buildOwner, createFakeAuthGateway, createTestDeviceAuthMemory } from "@/test/fakes"
import { renderApp } from "@/test/render-app"
import { AUTH_COPY } from "../constants/copy"
import { SESSION_STATE } from "../types/auth-gateway"

const OWNER = buildOwner()
const OFFLINE_DATA_KEY = ["dashboard", "summary"]
const OFFLINE_DATA = { salesCents: 8500 }
const signedOut = () =>
  createFakeAuthGateway({
    checkSession: vi.fn(async () => ({ state: SESSION_STATE.unauthenticated })),
  })
const unreachable = () =>
  createFakeAuthGateway({ checkSession: vi.fn(async () => ({ state: SESSION_STATE.unreachable })) })

function memoryOfSignedInDevice() {
  const memory = createTestDeviceAuthMemory()
  memory.rememberSignedInOwner(OWNER)
  memory.rememberLocalPasskey()
  return memory
}

function findGreeting() {
  return screen.findByRole("heading", { level: 1, name: HOME_COPY.greeting(OWNER.name) })
}

describe("AuthenticatedLayout", () => {
  it.each([ROUTES.home, ROUTES.sell])("redirects %s to /login without a session", async (path) => {
    const { router } = renderApp({ initialPath: path, gateway: signedOut() })

    expect(await screen.findByRole("button", { name: AUTH_COPY.passkey.signIn })).toBeVisible()
    expect(router.state.location.pathname).toBe(ROUTES.login)
  })

  it("redirects to /login offline when this device was never signed in", async () => {
    const { router } = renderApp({
      initialPath: ROUTES.home,
      gateway: unreachable(),
      online: false,
    })

    expect(await screen.findByRole("button", { name: AUTH_COPY.passkey.signIn })).toBeVisible()
    expect(router.state.location.pathname).toBe(ROUTES.login)
  })

  it("opens the shell offline for a device that was signed in before", async () => {
    renderApp({
      initialPath: ROUTES.home,
      gateway: unreachable(),
      memory: memoryOfSignedInDevice(),
      online: false,
    })

    expect(await findGreeting()).toBeVisible()
    expect(screen.getAllByText(SHARED_COPY.sync.offline).length).toBeGreaterThan(0)
    expect(screen.queryByText(AUTH_COPY.sessionExpired.title)).not.toBeInTheDocument()
  })

  it("keeps the shell open with a non-blocking banner when the session expired", async () => {
    renderApp({ initialPath: ROUTES.home, gateway: signedOut(), memory: memoryOfSignedInDevice() })

    expect(await findGreeting()).toBeVisible()
    const banner = screen.getByRole("alert")
    expect(within(banner).getByText(AUTH_COPY.sessionExpired.title)).toBeVisible()
    expect(
      within(banner).getByRole("link", { name: AUTH_COPY.sessionExpired.action }),
    ).toHaveAttribute("href", ROUTES.login)
  })

  it("signs out from the account menu and forgets the owner on this device", async () => {
    const memory = memoryOfSignedInDevice()
    const { router, gateway } = renderApp({ initialPath: ROUTES.home, memory })
    const user = userEvent.setup()

    await user.click(await screen.findByRole("button", { name: AUTH_COPY.account.menuLabel }))
    await user.click(await screen.findByRole("menuitem", { name: AUTH_COPY.account.signOut }))

    expect(await screen.findByRole("button", { name: AUTH_COPY.passkey.signIn })).toBeVisible()
    expect(router.state.location.pathname).toBe(ROUTES.login)
    expect(gateway.signOut).toHaveBeenCalledTimes(1)
    expect(memory.readSignedInOwner()).toBeNull()
  })

  it("drops the business data kept for offline views when signing out", async () => {
    const { queryClient } = renderApp({
      initialPath: ROUTES.home,
      memory: memoryOfSignedInDevice(),
    })
    queryClient.setQueryData(OFFLINE_DATA_KEY, OFFLINE_DATA)
    queryClient
      .getQueryCache()
      .find({ queryKey: OFFLINE_DATA_KEY })
      ?.setOptions({
        queryKey: OFFLINE_DATA_KEY,
        ...OFFLINE_PERSISTED_QUERY,
      })
    const user = userEvent.setup()

    await user.click(await screen.findByRole("button", { name: AUTH_COPY.account.menuLabel }))
    await user.click(await screen.findByRole("menuitem", { name: AUTH_COPY.account.signOut }))

    await screen.findByRole("button", { name: AUTH_COPY.passkey.signIn })
    expect(queryClient.getQueryData(OFFLINE_DATA_KEY)).toBeUndefined()
  })
})

describe("passkey prompt", () => {
  it("registers a passkey named after this device", async () => {
    const stores = createDeviceStatusStores()
    stores.device.getState().registered("A", "Mostrador")
    const { gateway, memory } = renderApp({ initialPath: ROUTES.home, stores })
    const user = userEvent.setup()

    const dialog = await screen.findByRole("dialog", { name: AUTH_COPY.registerPasskey.title })
    await user.click(
      within(dialog).getByRole("button", { name: AUTH_COPY.registerPasskey.register }),
    )

    expect(gateway.addPasskey).toHaveBeenCalledWith(SHARED_COPY.device.registered("A", "Mostrador"))
    expect(memory.hasLocalPasskey()).toBe(true)
  })

  it("stays away after 'Ahora no' until the next password sign-in", async () => {
    const memory = createTestDeviceAuthMemory()
    renderApp({ initialPath: ROUTES.home, memory })
    const user = userEvent.setup()

    const dialog = await screen.findByRole("dialog", { name: AUTH_COPY.registerPasskey.title })
    await user.click(within(dialog).getByRole("button", { name: AUTH_COPY.registerPasskey.notNow }))

    expect(memory.isPasskeyPromptDismissed()).toBe(true)
    expect(memory.hasLocalPasskey()).toBe(false)
  })

  it("waits until the device has its label, so the passkey is named after it", async () => {
    renderApp({ initialPath: ROUTES.home, stores: createDeviceStatusStores() })

    expect(await findGreeting()).toBeVisible()
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
  })

  it("is not shown on a device that already has a passkey", async () => {
    renderApp({ initialPath: ROUTES.home, memory: memoryOfSignedInDevice() })

    expect(await findGreeting()).toBeVisible()
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
  })
})
