import { type BrowserContext, expect, type Page, test } from "@playwright/test"
import { SECURITY_COPY } from "../src/features/auth/constants/security-copy"
import { PRINTER_SETUP_COPY } from "../src/features/printing/constants/setup-copy"
import { SETTINGS_COPY } from "../src/features/settings/constants/copy"
import { OWNER_STATE_PATH } from "./helpers/local-owner"
import { collectPageErrors } from "./helpers/page-errors"

const BUSINESS_PATH = "/ajustes?seccion=negocio"
const SECURITY_PATH = "/ajustes?seccion=seguridad"
const CUSTOMER_PREVIEW = PRINTER_SETUP_COPY.preview.frameTitle.customer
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

function customerPreview(page: Page) {
  return page.frameLocator(`iframe[title="${CUSTOMER_PREVIEW}"]`).locator("body")
}

test("saves the ticket footer and still previews it after a reload", async ({ page }) => {
  const errors = collectPageErrors(page)
  // Unique per run: the local D1 keeps the profile between runs.
  const footer = `Gracias, vuelve pronto ${Date.now()}`

  await page.goto(BUSINESS_PATH)
  const footerField = page.getByLabel(SETTINGS_COPY.business.footer)
  await footerField.fill(footer)
  await expect(customerPreview(page)).toContainText(footer)
  await page.getByRole("button", { name: SETTINGS_COPY.business.save }).click()
  await expect(page.getByText(SETTINGS_COPY.business.saved)).toBeVisible()

  await page.reload()
  await expect(page.getByLabel(SETTINGS_COPY.business.footer)).toHaveValue(footer)
  await expect(customerPreview(page)).toContainText(footer)
  expect(errors).toEqual([])
})

test("adds a passkey on this device and lists it as this device's", async ({ browser }) => {
  const context = await browser.newContext({ storageState: OWNER_STATE_PATH })
  const page = await context.newPage()
  await addVirtualAuthenticator(context, page)

  await page.goto(SECURITY_PATH)
  await page.getByRole("button", { name: SECURITY_COPY.passkeys.add }).click()
  await expect(page.getByText(SECURITY_COPY.passkeys.added)).toBeVisible()

  const thisDevicePasskey = page
    .getByRole("row")
    .filter({ has: page.getByText(SECURITY_COPY.passkeys.current, { exact: true }) })
  await expect(thisDevicePasskey).toHaveCount(1)
  await context.close()
})
