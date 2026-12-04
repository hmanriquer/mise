import { env } from "cloudflare:workers"
import {
  API_PATH_PREFIX,
  API_VERSION_PREFIX,
  deleteExpensePath,
  EXPENSES_PATH,
  type ExpenseCreatedEvent,
  type ExpenseListResponse,
  expenseListResponseSchema,
  expensePath,
} from "@workspace/contracts"
import { expect } from "vitest"
import type { OwnerClient } from "../../../shared/__tests__/support/owner-client"
import { expenseEvent } from "../../../shared/__tests__/support/sync-events"
import { syncResults } from "../../../shared/__tests__/support/sync-session"

const V1 = `${API_PATH_PREFIX}${API_VERSION_PREFIX}`

export function expensesUrl(query: Record<string, string>): string {
  return `${V1}${EXPENSES_PATH}?${new URLSearchParams(query)}`
}

// Every response must satisfy the contract the web app parses it with.
export async function listExpenses(
  client: OwnerClient,
  query: Record<string, string>,
): Promise<ExpenseListResponse> {
  const response = await client.request(expensesUrl(query))
  expect(response.status).toBe(200)
  return expenseListResponseSchema.parse(await response.json())
}

export function expenseUrl(expenseId: string): string {
  return `${V1}${expensePath(expenseId)}`
}

export function patchExpense(client: OwnerClient, expenseId: string, body: unknown) {
  return client.request(expenseUrl(expenseId), { method: "PATCH", body })
}

export function deleteExpense(client: OwnerClient, expenseId: string, version: number) {
  return client.request(`${V1}${deleteExpensePath(expenseId, version)}`, { method: "DELETE" })
}

// Records an expense the way a device does: an ExpenseCreated event through POST /sync.
export async function syncExpense(
  client: OwnerClient,
  deviceId: string,
  overrides: Partial<ExpenseCreatedEvent> = {},
): Promise<ExpenseCreatedEvent> {
  const event = await expenseEvent({ deviceId }, overrides)
  await syncResults(client, [event])
  return event
}

type StoredExpenseRow = {
  amount_cents: number
  business_date: string
  version: number
  updated_at: number
  deleted_at: number | null
  payload_hash: string
}

// The raw D1 row, soft-deleted or not.
export function storedExpense(expenseId: string) {
  return env.DB.prepare(
    "SELECT amount_cents, business_date, version, updated_at, deleted_at, payload_hash FROM expense WHERE id = ?",
  )
    .bind(expenseId)
    .first<StoredExpenseRow>()
}
