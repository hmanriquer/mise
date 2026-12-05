import { expect, type Page } from "@playwright/test"
import {
  API_PATH_PREFIX,
  API_VERSION_PREFIX,
  CURRENT_DEVICE_PATH,
  type CurrentDeviceResponse,
  currentDeviceResponseSchema,
  formatMxn,
  ORDERS_PATH,
  type OrderDetail,
  type OrderSummary,
  orderDetailSchema,
  orderListResponseSchema,
  orderPath,
  toBusinessDate,
  toCents,
} from "@workspace/contracts"
import { CHECKOUT_COPY } from "../../src/features/checkout/constants/copy"
import { SELL_COPY } from "../../src/features/selling/constants/copy"
import { SYNC_COPY } from "../../src/features/shared/constants/sync-copy"
import { MISE_DATABASE_NAME } from "../../src/features/sync/constants/database"

const API_BASE = `${API_PATH_PREFIX}${API_VERSION_PREFIX}`
const OUTBOX_STORE = "outbox"

export const SELL_PATH = "/vender"

export function cart(page: Page) {
  return page.getByRole("region", { name: SELL_COPY.cart.title })
}

function productTile(page: Page, name: string) {
  return page.getByRole("button", { name: new RegExp(`^${name} `) })
}

// The locked mock's cart: Banderilla Sencilla · Queso $40 and Papas a la francesa $45.
export async function addMockCart(page: Page) {
  await productTile(page, "Banderilla").click()
  await page.getByRole("button", { name: "Sencilla", exact: true }).click()
  await page.getByRole("button", { name: `Queso ${formatMxn(toCents(40))}`, exact: true }).click()
  await expect(page.getByRole("dialog")).toBeHidden()
  await productTile(page, "Papas a la francesa").click()
}

// Loads /vender online and returns what the server knows about this device once the app has
// reconciled its folio counter with it (max(local, server) + 1).
export async function openSellOnline(page: Page): Promise<CurrentDeviceResponse> {
  const reconciled = page.waitForResponse((response) =>
    response.url().includes(`${API_BASE}${CURRENT_DEVICE_PATH}`),
  )
  await page.goto(SELL_PATH)
  const device = currentDeviceResponseSchema.parse(await (await reconciled).json())
  await expect(productTile(page, "Banderilla")).toBeVisible()
  return device
}

export function checkoutDialog(page: Page) {
  return page.getByRole("dialog")
}

// The folio the checkout's done step shows for the sale it just recorded.
export function shownFolio(page: Page) {
  return checkoutDialog(page).getByRole("status", { name: CHECKOUT_COPY.done.folioLabel })
}

export interface StoredOutboxEntry {
  id: string
  folio: string | null
}

// The Dexie outbox as stored, read with plain IndexedDB so the test does not depend on Dexie.
export function readOutbox(page: Page): Promise<StoredOutboxEntry[]> {
  return page.evaluate(
    ({ database, store }) =>
      new Promise<StoredOutboxEntry[]>((resolve, reject) => {
        const opening = indexedDB.open(database)
        opening.onerror = () => reject(opening.error)
        opening.onsuccess = () => {
          const reading = opening.result.transaction(store).objectStore(store).getAll()
          reading.onsuccess = () => {
            opening.result.close()
            resolve(reading.result.map(({ id, folio }) => ({ id, folio })))
          }
        }
      }),
    { database: MISE_DATABASE_NAME, store: OUTBOX_STORE },
  )
}

// Runs inside the page, so the request carries the app's origin and its Secure session cookie.
async function getJson(page: Page, path: string): Promise<unknown> {
  const { ok, body } = await page.evaluate(async (url) => {
    const response = await fetch(url)
    return { ok: response.ok, body: await response.json() }
  }, `${API_BASE}${path}`)
  expect(ok).toBe(true)
  return body
}

// Today's orders as D1 has them, read through the API with the owner's session.
export async function listTodaysOrders(page: Page): Promise<OrderSummary[]> {
  const today = toBusinessDate(Date.now())
  const query = new URLSearchParams({ from: today, to: today })
  const list = orderListResponseSchema.parse(await getJson(page, `${ORDERS_PATH}?${query}`))
  return list.items
}

export async function readOrderByFolio(page: Page, folio: string): Promise<OrderDetail> {
  const matches = (await listTodaysOrders(page)).filter((order) => order.folio === folio)
  expect(matches).toHaveLength(1)
  const [summary] = matches
  return orderDetailSchema.parse(await getJson(page, orderPath(summary?.id ?? "")))
}

export async function waitForEmptyOutbox(page: Page) {
  await expect.poll(() => readOutbox(page)).toEqual([])
  await expect(page.getByRole("button", { name: SYNC_COPY.synced })).toBeVisible()
}
