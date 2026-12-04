import { readFileSync } from "node:fs"
import { type BrowserContext, expect, type Page, test } from "@playwright/test"
import { AUTH_COPY } from "../src/features/auth/constants/copy"
import { HOME_COPY } from "../src/features/home/constants/copy"
import { E2E_OWNER, OWNER_STATE_PATH } from "./helpers/local-owner"

const HOME_PATH = "/"
const LOGIN_PATH = "/login"
const LEGACY_LOGIN_PATH = "/entrar"
const LOGIN_URL_PATTERN = /\/login$/
const SIGNED_OUT_STATE = { cookies: [], origins: [] }
// A platform authenticator with user verification, like Windows Hello or the tablet's PIN.
const VIRTUAL_AUTHENTICATOR = {
  protocol: "ctap2",
  transport: "internal",
  hasResidentKey: true,
  hasUserVerification: true,
  isUserVerified: true,
  automaticPresenceSimulation: true,
} as const

async function addVirtualAuthenticator(context: BrowserContext, page: Page) {
  const session = await context.newCDPSession(page)
  await session.send("WebAuthn.enable")
  await session.send("WebAuthn.addVirtualAuthenticator", { options: VIRTUAL_AUTHENTICATOR })
}

// The saved session without its passkey memory (localStorage), so this device has no passkey
// yet. Its registered device (IndexedDB) stays, so the test does not use up a device code.
function signedInWithoutPasskey() {
  const saved = JSON.parse(readFileSync(OWNER_STATE_PATH, "utf8"))
  const origins = saved.origins.map((origin: object) => ({ ...origin, localStorage: [] }))
  return { cookies: saved.cookies, origins }
}

test.describe("signed out", () => {
  test.use({ storageState: SIGNED_OUT_STATE })

  test("redirects the app to /login and keeps /entrar as an alias", async ({ page }) => {
    await page.goto(HOME_PATH)
    await expect(page).toHaveURL(LOGIN_URL_PATTERN)
    await expect(page.getByRole("button", { name: AUTH_COPY.passkey.signIn })).toBeVisible()

    await page.goto(LEGACY_LOGIN_PATH)
    await expect(page).toHaveURL(LOGIN_URL_PATTERN)
  })
})

test("registers a passkey on this device and signs in with it", async ({ browser }) => {
  const context = await browser.newContext({ storageState: signedInWithoutPasskey() })
  const page = await context.newPage()
  await addVirtualAuthenticator(context, page)

  await page.goto(HOME_PATH)
  await expect(page.getByRole("dialog", { name: AUTH_COPY.registerPasskey.title })).toBeVisible()
  await page.getByRole("button", { name: AUTH_COPY.registerPasskey.register }).click()
  await expect(page.getByText(AUTH_COPY.registerPasskey.registered)).toBeVisible()

  await context.clearCookies()
  await page.goto(LOGIN_PATH)
  await page.getByRole("button", { name: AUTH_COPY.passkey.signIn }).click()

  await expect(page).toHaveURL(HOME_PATH)
  await expect(
    page.getByRole("heading", { level: 1, name: HOME_COPY.greeting(E2E_OWNER.name) }),
  ).toBeVisible()
  await context.close()
})
