import { env } from "cloudflare:workers"
import {
  API_PATH_PREFIX,
  API_VERSION_PREFIX,
  CHANNEL,
  type Channel,
  COST_SUGGESTIONS_ACCEPT_PATH,
  COST_SUGGESTIONS_PATH,
  type CostSuggestionsResponse,
  costSuggestionsResponseSchema,
  type DateRange,
  EXPENSE_CATEGORY,
  type ExpenseCategory,
  PAYMENT_METHOD,
} from "@workspace/contracts"
import { expect } from "vitest"
import { middayOn } from "../../../shared/__tests__/support/business-time"
import type { OwnerClient } from "../../../shared/__tests__/support/owner-client"

export const SENCILLA_QUESO_ID = "banderilla-sencilla-queso"
export const SENCILLA_QUESO_PRICE_CENTS = 4000
export const SUGGESTIONS_URL = `${API_PATH_PREFIX}${API_VERSION_PREFIX}${COST_SUGGESTIONS_PATH}`
export const ACCEPT_URL = `${API_PATH_PREFIX}${API_VERSION_PREFIX}${COST_SUGGESTIONS_ACCEPT_PATH}`

const PAYMENT_BY_CHANNEL = {
  [CHANNEL.counter]: PAYMENT_METHOD.cardTerminal,
  [CHANNEL.didiFood]: PAYMENT_METHOD.didiFood,
} as const

export type SalesBlock = {
  // Tags the block's orders, so a test can void them.
  tag: string
  range: DateRange
  ordersPerDay: number
  variantId: string
  unitPriceCents: number
  channel?: Channel
  // Blocks that share dates need distinct folio sequences.
  firstFolioSeq?: number
}

// One order of one unit per row. D1 binds at most 100 parameters, so SQL generates the rows.
const INSERT_ORDERS_SQL = `
WITH RECURSIVE day(date) AS (
  SELECT ?1 UNION ALL SELECT date(date, '+1 day') FROM day WHERE date < ?2
), seq(n) AS (
  SELECT 1 UNION ALL SELECT n + 1 FROM seq WHERE n < ?3
)
INSERT INTO "order" (id, device_id, folio_seq, folio, business_date, channel, payment_method,
  total_cents, sold_at, received_at, payload_hash)
SELECT ?9 || date || '-' || n, ?4, ?10 + n, 'A-' || (?10 + n), date, ?5, ?6, ?7, ?8, ?8, ?9
FROM day, seq`

const INSERT_LINES_SQL = `
INSERT INTO order_item (order_id, line_number, variant_id, product_name, variant_label,
  quantity, unit_price_cents, line_total_cents, unit_cost_cents)
SELECT id, 1, ?2, ?2, ?2, 1, total_cents, total_cents, NULL FROM "order" WHERE payload_hash = ?1`

export async function insertSales(deviceId: string, block: SalesBlock): Promise<void> {
  const channel = block.channel ?? CHANNEL.counter
  await env.DB.batch([
    env.DB.prepare(INSERT_ORDERS_SQL).bind(
      block.range.from,
      block.range.to,
      block.ordersPerDay,
      deviceId,
      channel,
      PAYMENT_BY_CHANNEL[channel],
      block.unitPriceCents,
      middayOn(block.range.from),
      block.tag,
      block.firstFolioSeq ?? 0,
    ),
    env.DB.prepare(INSERT_LINES_SQL).bind(block.tag, block.variantId),
  ])
}

export async function voidSales(tag: string): Promise<void> {
  await env.DB.prepare(
    `UPDATE "order" SET voided_at = ?, void_reason = 'Pedido duplicado' WHERE payload_hash = ?`,
  )
    .bind(Date.now(), tag)
    .run()
}

export async function insertExpense(
  businessDate: string,
  amountCents: number,
  category: ExpenseCategory = EXPENSE_CATEGORY.supplies,
): Promise<string> {
  const id = crypto.randomUUID()
  const spentAt = middayOn(businessDate)
  await env.DB.prepare(
    `INSERT INTO expense (id, category, amount_cents, description, spent_at, business_date,
      payload_hash, created_at, updated_at) VALUES (?, ?, ?, 'Compra', ?, ?, 'fixture', ?, ?)`,
  )
    .bind(id, category, amountCents, spentAt, businessDate, spentAt, spentAt)
    .run()
  return id
}

export async function deleteExpense(id: string): Promise<void> {
  await env.DB.prepare("UPDATE expense SET deleted_at = ? WHERE id = ?").bind(Date.now(), id).run()
}

export function suggestionsUrl(query: Record<string, string> = {}): string {
  const search = new URLSearchParams(query).toString()
  return search === "" ? SUGGESTIONS_URL : `${SUGGESTIONS_URL}?${search}`
}

// Every response must satisfy the contract the web app parses it with.
export async function fetchSuggestions(
  owner: OwnerClient,
  query: Record<string, string> = {},
): Promise<CostSuggestionsResponse> {
  const response = await owner.request(suggestionsUrl(query))
  expect(response.status).toBe(200)
  return costSuggestionsResponseSchema.parse(await response.json())
}

export async function storedCost(variantId: string) {
  return env.DB.prepare("SELECT estimated_cost_cents, cost_source FROM variant WHERE id = ?")
    .bind(variantId)
    .first<{ estimated_cost_cents: number | null; cost_source: string | null }>()
}
