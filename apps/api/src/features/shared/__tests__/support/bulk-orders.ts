import { env } from "cloudflare:workers"
import { CHANNEL, type DateRange, PAYMENT_METHOD } from "@workspace/contracts"

const BULK_HASH = "bulk"
const BULK_SOLD_AT_MS = Date.parse("2026-11-01T18:00:00.000Z")
const ORDER_TOTAL_CENTS = 7000
// Every bulk order has two lines: a Refresco ($30, no cost) and a Sencilla · Queso ($40,
// snapshot cost $15). D1 binds at most 100 parameters, so SQL generates the rows itself.
export const LINES_PER_BULK_ORDER = 2

const INSERT_ORDERS_SQL = `
WITH RECURSIVE day(date) AS (
  SELECT ?1 UNION ALL SELECT date(date, '+1 day') FROM day WHERE date < ?2
), seq(n) AS (
  SELECT 1 UNION ALL SELECT n + 1 FROM seq WHERE n < ?3
)
INSERT INTO "order" (id, device_id, folio_seq, folio, business_date, channel, payment_method,
  total_cents, sold_at, received_at, payload_hash)
SELECT date || '-' || n, ?4, n, 'A-' || n, date, ?5, ?6, ?7, ?8, ?8, ?9 FROM day, seq`

const INSERT_LINES_SQL = `
INSERT INTO order_item (order_id, line_number, variant_id, product_name, variant_label,
  quantity, unit_price_cents, line_total_cents, unit_cost_cents)
SELECT id, 1, 'refresco', 'Refresco', 'Refresco', 1, 3000, 3000, NULL
FROM "order" WHERE payload_hash = ?1 AND business_date BETWEEN ?2 AND ?3
UNION ALL
SELECT id, 2, 'banderilla-sencilla-queso', 'Banderilla', 'Sencilla · Queso', 1, 4000, 4000, 1500
FROM "order" WHERE payload_hash = ?1 AND business_date BETWEEN ?2 AND ?3`

// Inserts `ordersPerDay` counter orders, with their lines, on every date of the range.
export async function insertBulkOrders(
  deviceId: string,
  range: DateRange,
  ordersPerDay: number,
): Promise<void> {
  await env.DB.batch([
    env.DB.prepare(INSERT_ORDERS_SQL).bind(
      range.from,
      range.to,
      ordersPerDay,
      deviceId,
      CHANNEL.counter,
      PAYMENT_METHOD.cardTerminal,
      ORDER_TOTAL_CENTS,
      BULK_SOLD_AT_MS,
      BULK_HASH,
    ),
    env.DB.prepare(INSERT_LINES_SQL).bind(BULK_HASH, range.from, range.to),
  ])
}
