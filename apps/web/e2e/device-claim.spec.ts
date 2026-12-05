import { readFileSync } from "node:fs"
import { type Browser, expect, type Page, test } from "@playwright/test"
import {
  API_PATH_PREFIX,
  API_VERSION_PREFIX,
  CHANNEL,
  DEVICES_PATH,
  formatFolio,
  formatMxn,
  PAYMENT_METHOD,
  registerDeviceResponseSchema,
  revokeDevicePath,
  toCents,
} from "@workspace/contracts"
import { CHECKOUT_COPY } from "../src/features/checkout/constants/copy"
import { SELL_COPY } from "../src/features/selling/constants/copy"
import { PAYMENT_METHOD_LABELS } from "../src/features/shared/constants/sales-labels"
import { SYNC_FEATURE_COPY } from "../src/features/sync/constants/copy"
import {
  addMockCart,
  cart,
  checkoutDialog,
  openSellOnline,
  SELL_PATH,
  shownFolio,
  waitForEmptyOutbox,
} from "./helpers/checkout"
import { OWNER_STATE_PATH } from "./helpers/local-owner"

const COPY = SYNC_FEATURE_COPY.deviceRegistration
const API_BASE = `${API_PATH_PREFIX}${API_VERSION_PREFIX}`
const MOCK_TOTAL = formatMxn(toCents(85))
const HTTP_OK = 200
const LOGIN_PATH = "/login"

interface SavedOrigin {
  origin: string
  localStorage: { name: string; value: string }[]
  indexedDB?: unknown
}

// The owner's session without IndexedDB: this browser's device and outbox are gone, as after
// clearing its storage, yet it is signed in and keeps the dismissed passkey prompt.
function signedInWithoutDevice() {
  const saved = JSON.parse(readFileSync(OWNER_STATE_PATH, "utf8")) as {
    cookies: []
    origins: SavedOrigin[]
  }
  return {
    cookies: saved.cookies,
    origins: saved.origins.map(({ origin, localStorage }) => ({ origin, localStorage })),
  }
}

async function freshBrowser(browser: Browser) {
  const context = await browser.newContext({ storageState: signedInWithoutDevice() })
  return { context, page: await context.newPage() }
}

async function sellByCardTerminal(page: Page) {
  await addMockCart(page)
  await cart(page)
    .getByRole("button", { name: SELL_COPY.cta.counter(MOCK_TOTAL) })
    .click()
  await checkoutDialog(page)
    .getByRole("button", { name: PAYMENT_METHOD_LABELS[PAYMENT_METHOD.cardTerminal] })
    .click()
  await checkoutDialog(page)
    .getByRole("button", { name: CHECKOUT_COPY.channels[CHANNEL.counter].confirm })
    .click()
}

async function startNewOrder(page: Page) {
  await checkoutDialog(page).getByRole("button", { name: CHECKOUT_COPY.done.newOrder }).click()
  await expect(checkoutDialog(page)).toBeHidden()
}

// Frees the letter again, pass or fail: the local D1 keeps devices between runs.
async function revoke(browser: Browser, deviceId: string) {
  const { context, page } = await freshBrowser(browser)
  await page.goto(LOGIN_PATH)
  const status = await page.evaluate(
    (url) => fetch(url, { method: "POST" }).then((response) => response.status),
    `${API_BASE}${revokeDevicePath(deviceId)}`,
  )
  await context.close()
  expect(status).toBe(HTTP_OK)
}

test("a browser that lost its storage takes back its letter and continues its folios", async ({
  browser,
}) => {
  // Its own device, so these folios never mix with the suite device's sales.
  const label = `Caja ${Date.now()}`
  const before = await freshBrowser(browser)
  const registered = before.page.waitForResponse(
    (response) =>
      response.url().endsWith(`${API_BASE}${DEVICES_PATH}`) &&
      response.request().method() === "POST",
  )
  await before.page.goto(SELL_PATH)
  const registration = before.page.getByRole("dialog", { name: COPY.title })
  await registration.getByLabel(COPY.label).fill(label)
  await registration.getByRole("button", { name: COPY.submit }).click()
  const device = registerDeviceResponseSchema.parse(await (await registered).json())
  await expect(registration).toBeHidden()

  try {
    const server = await openSellOnline(before.page)
    const sold = formatFolio(device.code, server.maxFolioSeqToday + 1)
    await sellByCardTerminal(before.page)
    await expect(shownFolio(before.page)).toHaveText(sold)
    await startNewOrder(before.page)
    await waitForEmptyOutbox(before.page)
    await before.context.close()

    const after = await freshBrowser(browser)
    await after.page.goto(SELL_PATH)
    const dialog = after.page.getByRole("dialog", { name: COPY.title })
    await expect(dialog.getByText(COPY.claim.warning)).toBeVisible()
    await dialog.getByRole("button", { name: COPY.claim.use(device.code, label) }).click()
    await expect(dialog).toBeHidden()

    const next = formatFolio(device.code, server.maxFolioSeqToday + 2)
    await sellByCardTerminal(after.page)
    await expect(shownFolio(after.page)).toHaveText(next)
    await startNewOrder(after.page)
    await waitForEmptyOutbox(after.page)
    // The server stored it under the same device: its last folio today is the one just shown.
    const reconciled = await openSellOnline(after.page)
    expect(reconciled).toEqual({ code: device.code, maxFolioSeqToday: server.maxFolioSeqToday + 2 })
    await after.context.close()
  } finally {
    await revoke(browser, device.id)
  }
})
