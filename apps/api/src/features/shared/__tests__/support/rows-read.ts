import { env } from "cloudflare:workers"

type BuiltQuery = { toSQL(): { sql: string; params: unknown[] } }

// Runs the exact statements a repository builds through D1 and adds up their rows_read.
export async function rowsReadBy(queries: readonly BuiltQuery[]): Promise<number> {
  const statements = queries.map((query) => {
    const { sql, params } = query.toSQL()
    return env.DB.prepare(sql).bind(...params)
  })
  const results = await env.DB.batch(statements)
  return results.reduce((sum, result) => sum + result.meta.rows_read, 0)
}

// SQLite's plan for one statement, e.g. "SEARCH order USING INDEX order_business_date_id_idx".
export async function queryPlan(query: BuiltQuery): Promise<string> {
  const { sql, params } = query.toSQL()
  const { results } = await env.DB.prepare(`EXPLAIN QUERY PLAN ${sql}`)
    .bind(...params)
    .all<{ detail: string }>()
  return results.map((row) => row.detail).join("\n")
}
