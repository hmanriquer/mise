import { expect, type Page, test } from "@playwright/test"
import { formatMxn, toCents } from "@workspace/contracts"
import { EXPENSES_COPY } from "../src/features/expenses/constants/copy"
import { SYNC_COPY } from "../src/features/shared/constants/sync-copy"
import { readOutbox } from "./helpers/checkout"
import { listExpensesNamed } from "./helpers/expenses"
import { waitForServiceWorkerControl } from "./helpers/service-worker"

const EXPENSES_PATH = "/gastos"
const FORM = EXPENSES_COPY.form

// Tests run in parallel against one D1: each finds its own expense by a unique description.
function uniqueDescription(label: string): string {
  return `${label} ${crypto.randomUUID().slice(0, 8)}`
}

function overlay(page: Page, title: string) {
  return page.getByRole("dialog", { name: title })
}

function row(page: Page, description: string) {
  return page.getByRole("row").filter({ hasText: description })
}

async function recordExpense(page: Page, amountPesos: number, description: string) {
  await page.getByRole("button", { name: EXPENSES_COPY.register }).click()
  const form = overlay(page, FORM.newTitle)
  await form.getByLabel(FORM.amount).fill(String(amountPesos))
  await form.getByLabel(FORM.description).fill(description)
  await form.getByRole("button", { name: FORM.save }).click()
  await expect(form).toBeHidden()
  await expect(page.getByText(EXPENSES_COPY.toasts.recorded)).toBeVisible()
}

async function openRowAction(page: Page, description: string, action: string) {
  await page.getByRole("button", { name: EXPENSES_COPY.table.rowActions(description) }).click()
  await page.getByRole("menuitem", { name: action }).click()
}

test.describe("gastos", () => {
  test("records an expense offline and lists it once, after it syncs", async ({
    page,
    context,
  }) => {
    const description = uniqueDescription("Aceite y harina")
    await page.goto(EXPENSES_PATH)
    await waitForServiceWorkerControl(page)

    await context.setOffline(true)
    await expect(page.getByText(EXPENSES_COPY.offline.description)).toBeVisible()
    await recordExpense(page, 350, description)
    expect(await readOutbox(page)).toHaveLength(1)

    await context.setOffline(false)
    await expect(row(page, description)).toContainText(formatMxn(toCents(350)))
    await expect.poll(() => readOutbox(page)).toEqual([])
    await expect(page.getByRole("button", { name: SYNC_COPY.synced })).toBeVisible()
    expect(await listExpensesNamed(page, description)).toHaveLength(1)
  })

  test("edits and deletes an expense online", async ({ page }) => {
    const description = uniqueDescription("Recarga de gas")
    await page.goto(EXPENSES_PATH)
    await recordExpense(page, 220, description)
    await expect(row(page, description)).toContainText(formatMxn(toCents(220)))

    await openRowAction(page, description, EXPENSES_COPY.table.edit)
    const editor = overlay(page, FORM.editTitle)
    await expect(editor.getByLabel(FORM.amount)).toHaveValue("220.00")
    await editor.getByLabel(FORM.amount).fill("240.50")
    await editor.getByRole("button", { name: FORM.saveChanges }).click()
    await expect(editor).toBeHidden()
    await expect(row(page, description)).toContainText(formatMxn(toCents(240.5)))

    await openRowAction(page, description, EXPENSES_COPY.table.delete)
    const confirm = page.getByRole("alertdialog", { name: EXPENSES_COPY.deleteDialog.title })
    await confirm.getByRole("button", { name: EXPENSES_COPY.deleteDialog.confirm }).click()
    await expect(page.getByText(EXPENSES_COPY.toasts.deleted)).toBeVisible()
    await expect(row(page, description)).toHaveCount(0)
    expect(await listExpensesNamed(page, description)).toEqual([])
  })
})
