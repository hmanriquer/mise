import { env } from "cloudflare:workers"
import { buildSeedRows, buildSeedStatements, MENU_SEED } from "@workspace/db/seed"

export const SEEDED_AT_MS = Date.parse("2026-11-20T18:00:00.000Z")

// The Reina de Espadas menu, exactly as `pnpm db:seed:*` writes it.
export async function seedMenu(nowMs: number = SEEDED_AT_MS): Promise<void> {
  const statements = buildSeedStatements(buildSeedRows(MENU_SEED, nowMs))
  await env.DB.batch(statements.map((statement) => env.DB.prepare(statement)))
}
