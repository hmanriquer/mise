import { env } from "cloudflare:workers"
import { createDatabase } from "@workspace/db"
import { buildSeedRows, buildSeedStatements, MENU_SEED } from "@workspace/db/seed"

const SEEDED_AT_MS = Date.parse("2026-11-01T18:00:00.000Z")

// Children before parents, so foreign keys hold while rows are deleted. The shared setup
// only empties the auth tables.
const SALES_TABLES_IN_DELETE_ORDER = [
  "order_void",
  "order_item",
  "order",
  "expense",
  "device",
  "variant_price",
  "variant_option_value",
  "variant",
  "option_value",
  "option_group",
  "product",
  "category",
  "business_profile",
]

export function testDatabase() {
  return createDatabase(env.DB)
}

export async function resetSalesData(): Promise<void> {
  await env.DB.batch(
    SALES_TABLES_IN_DELETE_ORDER.map((table) => env.DB.prepare(`DELETE FROM "${table}"`)),
  )
}

// The real Reina de Espadas menu, every cost unknown.
export async function seedMenu(): Promise<void> {
  const statements = buildSeedStatements(buildSeedRows(MENU_SEED, SEEDED_AT_MS))
  await env.DB.batch(statements.map((statement) => env.DB.prepare(statement)))
}
