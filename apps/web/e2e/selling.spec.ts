import { expect, type Page, test } from "@playwright/test"
import { formatMxn, toCents } from "@workspace/contracts"
import { SELL_COPY } from "../src/features/selling/constants/copy"
import { collectPageErrors } from "./helpers/page-errors"
import { waitForServiceWorkerControl } from "./helpers/service-worker"

const SELL_PATH = "/vender"
// The catalog revalidates on load and on focus; offline the browser logs each refused request.
const OFFLINE_REQUEST_ERROR = "net::ERR_INTERNET_DISCONNECTED"

function cart(page: Page) {
  return page.getByRole("region", { name: SELL_COPY.cart.title })
}

function productTile(page: Page, name: string) {
  return page.getByRole("button", { name: new RegExp(`^${name} `) })
}

function checkoutButton(page: Page, pesos: number) {
  return cart(page).getByRole("button", {
    name: SELL_COPY.cta.counter(formatMxn(toCents(pesos))),
  })
}

async function addBanderilla(page: Page, sabor: string, relleno: string, pesos: number) {
  await productTile(page, "Banderilla").click()
  await page.getByRole("button", { name: sabor, exact: true }).click()
  await page
    .getByRole("button", { name: `${relleno} ${formatMxn(toCents(pesos))}`, exact: true })
    .click()
  await expect(page.getByRole("dialog")).toBeHidden()
}

test.describe("Vender", () => {
  test("builds a mixed cart from the offline catalog", async ({ page }) => {
    const pageErrors = collectPageErrors(page)
    await page.goto(SELL_PATH)

    await expect(productTile(page, "Banderilla")).toContainText(
      SELL_COPY.startingPrice(formatMxn(toCents(15))),
    )
    await addBanderilla(page, "Sencilla", "Queso", 40)
    await productTile(page, "Papas a la francesa").click()
    await addBanderilla(page, "Coreana", "Queso", 55)
    await productTile(page, "Refresco").click()
    await cart(page)
      .getByRole("button", { name: SELL_COPY.cart.increment("Refresco") })
      .click()

    await expect(cart(page).getByText(SELL_COPY.cart.summary("Mostrador", 5))).toBeVisible()
    await expect(cart(page).getByText("Coreana · Queso")).toBeVisible()
    await expect(checkoutButton(page, 200)).toBeEnabled()
    expect(pageErrors).toEqual([])
  })

  test("keeps selling with the network off after one online load", async ({ page, context }) => {
    const pageErrors = collectPageErrors(page)
    await page.goto(SELL_PATH)
    await expect(productTile(page, "Banderilla")).toBeVisible()
    await waitForServiceWorkerControl(page)

    await context.setOffline(true)
    await page.reload()
    await addBanderilla(page, "Coreana", "Queso", 55)
    await productTile(page, "Papas a la francesa").click()

    await expect(checkoutButton(page, 100)).toBeEnabled()
    expect(pageErrors.filter((error) => !error.includes(OFFLINE_REQUEST_ERROR))).toEqual([])
  })
})
