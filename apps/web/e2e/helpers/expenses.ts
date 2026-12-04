import { expect, type Page } from "@playwright/test"
import {
  API_PATH_PREFIX,
  API_VERSION_PREFIX,
  EXPENSES_PATH,
  type Expense,
  expenseListResponseSchema,
  toBusinessDate,
} from "@workspace/contracts"

const API_BASE = `${API_PATH_PREFIX}${API_VERSION_PREFIX}`

// Today's live expenses with this description, as D1 has them, read with the owner's session.
export async function listExpensesNamed(page: Page, description: string): Promise<Expense[]> {
  const today = toBusinessDate(Date.now())
  const query = new URLSearchParams({ from: today, to: today })
  const { ok, body } = await page.evaluate(async (url) => {
    const response = await fetch(url)
    return { ok: response.ok, body: await response.json() }
  }, `${API_BASE}${EXPENSES_PATH}?${query}`)
  expect(ok).toBe(true)
  const list = expenseListResponseSchema.parse(body)
  return list.items.filter((expense) => expense.description === description)
}
