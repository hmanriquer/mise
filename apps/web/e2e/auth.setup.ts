import { existsSync, readFileSync } from "node:fs"
import { type Browser, expect, type Page, test as setup } from "@playwright/test"
import {
  API_PATH_PREFIX,
  API_VERSION_PREFIX,
  BOOTSTRAP_PATH,
  BOOTSTRAP_TOKEN_HEADER,
} from "@workspace/contracts"
import { AUTH_COPY } from "../src/features/auth/constants/copy"
import { HOME_COPY } from "../src/features/home/constants/copy"
import { SYNC_FEATURE_COPY } from "../src/features/sync/constants/copy"
import { MISE_DATABASE_NAME } from "../src/features/sync/constants/database"
import { E2E_OWNER, OWNER_STATE_PATH, readBootstrapToken } from "./helpers/local-owner"

const LOGIN_PATH = "/login"
const HOME_PATH = "/"
const BOOTSTRAP_URL = `${API_PATH_PREFIX}${API_VERSION_PREFIX}${BOOTSTRAP_PATH}`
const SESSION_URL = `${API_PATH_PREFIX}/auth/get-session`
const PASSWORD_SIGN_IN_URL = `${API_PATH_PREFIX}/auth/sign-in/email`
const HTTP_CREATED = 201
const HTTP_OK = 200
const HTTP_GONE = 410
const DEVICE_REGISTRATION = SYNC_FEATURE_COPY.deviceRegistration

// Requests run inside the page, so they carry the app's origin and its Secure cookies.
function postJson(page: Page, url: string, body: unknown, headers: Record<string, string> = {}) {
  return page.evaluate(
    async (request) => {
      const response = await fetch(request.url, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...request.headers },
        body: JSON.stringify(request.body),
      })
      return response.status
    },
    { url, body, headers },
  )
}

// A saved state from before device registration would stop every test at its dialog.
function savedStateHasDevice(): boolean {
  const saved = JSON.parse(readFileSync(OWNER_STATE_PATH, "utf8"))
  return saved.origins.some((origin: { indexedDB?: { name: string }[] }) =>
    origin.indexedDB?.some((database) => database.name === MISE_DATABASE_NAME),
  )
}

// Password sign-ins are rate limited, so a still-valid saved session is reused across runs.
async function hasValidSavedSession(browser: Browser): Promise<boolean> {
  if (!existsSync(OWNER_STATE_PATH) || !savedStateHasDevice()) {
    return false
  }
  const context = await browser.newContext({ storageState: OWNER_STATE_PATH })
  const page = await context.newPage()
  await page.goto(LOGIN_PATH)
  const session = await page.evaluate(
    (url) => fetch(url).then((response) => response.json()),
    SESSION_URL,
  )
  await context.close()
  return session !== null
}

async function signInOwner(page: Page) {
  const bootstrapStatus = await postJson(page, BOOTSTRAP_URL, E2E_OWNER, {
    [BOOTSTRAP_TOKEN_HEADER]: readBootstrapToken(),
  })
  if (bootstrapStatus === HTTP_CREATED) {
    return
  }
  expect(bootstrapStatus).toBe(HTTP_GONE)
  const signInStatus = await postJson(page, PASSWORD_SIGN_IN_URL, {
    email: E2E_OWNER.email,
    password: E2E_OWNER.password,
  })
  expect(
    signInStatus,
    "local D1 has another owner: set E2E_OWNER_NAME, E2E_OWNER_EMAIL and E2E_OWNER_PASSWORD",
  ).toBe(HTTP_OK)
}

setup("signs the owner in once for the suite", async ({ browser, page }) => {
  if (await hasValidSavedSession(browser)) {
    return
  }
  await page.goto(LOGIN_PATH)
  await signInOwner(page)

  await page.goto(HOME_PATH)
  // The first start registers the device, keeping the suggested label.
  const registration = page.getByRole("dialog", { name: DEVICE_REGISTRATION.title })
  await expect(registration.getByLabel(DEVICE_REGISTRATION.label)).toHaveValue(
    DEVICE_REGISTRATION.defaultLabel,
  )
  await registration.getByRole("button", { name: DEVICE_REGISTRATION.submit }).click()
  await expect(registration).toBeHidden()
  await page.getByRole("button", { name: AUTH_COPY.registerPasskey.notNow }).click()
  await expect(
    page.getByRole("heading", { level: 1, name: HOME_COPY.greeting(E2E_OWNER.name) }),
  ).toBeVisible()
  // The device lives in IndexedDB, so the saved state carries it to every test.
  await page.context().storageState({ path: OWNER_STATE_PATH, indexedDB: true })
})
