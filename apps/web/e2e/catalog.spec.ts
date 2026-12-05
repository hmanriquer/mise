import { expect, type Page, test } from "@playwright/test"
import {
  COST_SUGGESTION_MIN_DAYS,
  COST_SUGGESTION_MIN_ORDERS,
  formatMxn,
  toCents,
} from "@workspace/contracts"
import { CATALOG_ADMIN_COPY } from "../src/features/catalog-admin/constants/copy"
import { collectPageErrors } from "./helpers/page-errors"

const COPY = CATALOG_ADMIN_COPY
const CATALOG_PATH = "/catalogo"
const SELL_PATH = "/vender"
// No other spec sells it, so raising its price cannot break their expected totals.
const EDITED_PRODUCT = "Sunset"
const PRICE_STEP_PESOS = 1
// One bar for the orders, one for the days with sales.
const SAMPLE_PROGRESS_BARS = 2

function productTile(page: Page, name: string) {
  return page.getByRole("button", { name: new RegExp(`^${name} `) })
}

async function openEditor(page: Page, name: string) {
  await page.getByRole("button", { name: COPY.table.edit(name) }).click()
  return page.getByRole("dialog", { name })
}

test.describe("Catálogo", () => {
  test("a new Mostrador price shows up in Vender", async ({ page }) => {
    const pageErrors = collectPageErrors(page)
    await page.goto(CATALOG_PATH)
    const editor = await openEditor(page, EDITED_PRODUCT)
    const counterPrice = editor.getByRole("textbox", { name: COPY.editor.priceTabs.counter })

    // Steps up from whatever the local D1 holds, so the spec can run again on the same database.
    const newPesos = Number(await counterPrice.inputValue()) + PRICE_STEP_PESOS
    await counterPrice.fill(String(newPesos))
    await editor.getByRole("button", { name: COPY.editor.save }).click()
    await expect(page.getByText(COPY.editor.saved)).toBeVisible()

    await page.goto(SELL_PATH)
    await expect(productTile(page, EDITED_PRODUCT)).toContainText(formatMxn(toCents(newPesos)))
    expect(pageErrors).toEqual([])
  })

  test("Sugerir costos shows how far the sales are from enough data", async ({ page }) => {
    const pageErrors = collectPageErrors(page)
    await page.goto(CATALOG_PATH)
    await page.getByRole("button", { name: COPY.suggestCosts }).click()

    const sheet = page.getByRole("dialog", { name: COPY.suggest.title })
    await expect(sheet.getByText(COPY.suggest.insufficientTitle)).toBeVisible()
    await expect(
      sheet.getByText(
        COPY.suggest.insufficientBody(COST_SUGGESTION_MIN_ORDERS, COST_SUGGESTION_MIN_DAYS),
      ),
    ).toBeVisible()
    await expect(sheet.getByRole("progressbar")).toHaveCount(SAMPLE_PROGRESS_BARS)
    expect(pageErrors).toEqual([])
  })
})
