import { readFile } from "node:fs/promises"
import { expect, type Page, test } from "@playwright/test"
import { CHANNEL, formatMxn, PAYMENT_METHOD, toBusinessDate, toCents } from "@workspace/contracts"
import { ORDER_EXPORT_COLUMNS } from "../../api/src/features/exports/constants/export-columns"
import {
  CSV_EXTENSION,
  FILE_NAME_SEPARATOR,
  ORDERS_FILE_PREFIX,
} from "../../api/src/features/exports/constants/export-settings"
import { CHECKOUT_COPY } from "../src/features/checkout/constants/copy"
import { EXPORTS_COPY } from "../src/features/exports/constants/copy"
import { ORDERS_COPY } from "../src/features/orders/constants/copy"
import { SELL_COPY } from "../src/features/selling/constants/copy"
import { SHARED_COPY } from "../src/features/shared/constants/copy"
import { PAYMENT_METHOD_LABELS } from "../src/features/shared/constants/sales-labels"
import { addMockCart, cart, openSellOnline } from "./helpers/checkout"
import { waitForServiceWorkerControl } from "./helpers/service-worker"

const ORDERS_PATH = "/pedidos"
const MOCK_TOTAL_CENTS = toCents(85)
const MOCK_TOTAL = formatMxn(MOCK_TOTAL_CENTS)
const SEPARATOR = ORDERS_COPY.summary.separator
const VOID_REASON = "Se cobró dos veces"
const UTF8_BOM = "﻿"
const CSV_LINE_BREAK = /\r?\n/
const CSV_SEPARATOR = ","

function dialog(page: Page) {
  return page.getByRole("dialog")
}

function row(page: Page, folio: string) {
  return page.getByRole("row", { name: new RegExp(folio) })
}

function totalsLine(...parts: string[]): string {
  return parts.join(SEPARATOR)
}

// A sale with the shop's own terminal; returns the folio the checkout shows.
async function sellWithTerminal(page: Page): Promise<string> {
  await addMockCart(page)
  await cart(page)
    .getByRole("button", { name: SELL_COPY.cta.counter(MOCK_TOTAL) })
    .click()
  await dialog(page)
    .getByRole("button", { name: PAYMENT_METHOD_LABELS[PAYMENT_METHOD.cardTerminal] })
    .click()
  await dialog(page)
    .getByRole("button", { name: CHECKOUT_COPY.channels[CHANNEL.counter].confirm })
    .click()
  const folio = dialog(page).getByRole("status", { name: CHECKOUT_COPY.done.folioLabel })
  await expect(folio).toBeVisible()
  const shown = (await folio.textContent()) ?? ""
  await dialog(page).getByRole("button", { name: CHECKOUT_COPY.done.newOrder }).click()
  await expect(dialog(page)).toBeHidden()
  return shown
}

// Sales stay in this context's outbox: the suite's device records its synced sales only in
// checkout.spec, whose folio sequence a sync from here would break. The tab closes offline.
async function sellOffline(page: Page, count: number): Promise<string[]> {
  await page.goto("/")
  await waitForServiceWorkerControl(page)
  await openSellOnline(page)
  await page.context().setOffline(true)
  const folios: string[] = []
  for (let sale = 0; sale < count; sale += 1) {
    folios.push(await sellWithTerminal(page))
  }
  await page.getByRole("link", { name: SHARED_COPY.nav.orders }).click()
  await expect(page.getByRole("heading", { level: 1, name: ORDERS_COPY.title })).toBeVisible()
  return folios
}

test.describe("pedidos", () => {
  test("lists today's sales of this device offline", async ({ page }) => {
    const [folio = ""] = await sellOffline(page, 1)

    await expect(page.getByText(ORDERS_COPY.offline.title)).toBeVisible()
    await expect(row(page, folio).getByText(ORDERS_COPY.status.pending)).toBeVisible()
    await expect(page.getByRole("button", { name: ORDERS_COPY.offline.dateLocked })).toBeDisabled()
    await expect(page.getByRole("button", { name: EXPORTS_COPY.trigger })).toBeDisabled()
  })

  test("voids an order with a reason and leaves it out of the totals", async ({ page }) => {
    const [kept = "", voided = ""] = await sellOffline(page, 2)
    await expect(
      page.getByText(
        totalsLine(
          ORDERS_COPY.summary.orders(2),
          ORDERS_COPY.summary.sales(formatMxn(2 * MOCK_TOTAL_CENTS)),
          ORDERS_COPY.summary.queued(2),
        ),
      ),
    ).toBeVisible()

    await page.getByRole("button", { name: ORDERS_COPY.table.open(voided) }).click()
    const sheet = page.getByRole("dialog", { name: ORDERS_COPY.detail.title(voided) })
    await sheet.getByRole("button", { name: ORDERS_COPY.detail.void }).click()
    const confirm = page.getByRole("alertdialog", { name: ORDERS_COPY.void.title(voided) })
    await confirm.getByLabel(ORDERS_COPY.void.reason).fill(VOID_REASON)
    await confirm.getByRole("button", { name: ORDERS_COPY.void.confirm }).click()

    await expect(confirm).toBeHidden()
    await expect(sheet.getByText(VOID_REASON)).toBeVisible()
    await expect(
      page.getByText(
        totalsLine(
          ORDERS_COPY.summary.orders(1),
          ORDERS_COPY.summary.sales(MOCK_TOTAL),
          ORDERS_COPY.summary.voided(1, MOCK_TOTAL),
          ORDERS_COPY.summary.queued(2),
        ),
      ),
    ).toBeVisible()
    // The "Se anuló" toast sits over the sheet's footer on PC, so the sheet closes with Escape.
    await page.keyboard.press("Escape")
    await expect(sheet).toBeHidden()
    await expect(row(page, voided).getByText(ORDERS_COPY.status.voided)).toBeVisible()
    await expect(row(page, kept).getByText(ORDERS_COPY.status.pending)).toBeVisible()
  })

  test("exports today's orders as a CSV named for the day", async ({ page }) => {
    const today = toBusinessDate(Date.now())
    await page.goto(ORDERS_PATH)

    await page.getByRole("button", { name: EXPORTS_COPY.trigger }).click()
    const downloading = page.waitForEvent("download")
    await page.getByRole("menuitem", { name: new RegExp(EXPORTS_COPY.orders) }).click()
    const download = await downloading

    expect(download.suggestedFilename()).toBe(
      [ORDERS_FILE_PREFIX, today, today].join(FILE_NAME_SEPARATOR) + CSV_EXTENSION,
    )
    const path = await download.path()
    const [header] = (await readFile(path, "utf8")).split(CSV_LINE_BREAK)
    expect(header).toBe(`${UTF8_BOM}${ORDER_EXPORT_COLUMNS.join(CSV_SEPARATOR)}`)
  })
})
