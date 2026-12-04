import { auditLog, type Database, getTableColumns, type SQL, sql } from "@workspace/db"
import type { AuditLogRow } from "./audit-log-repository"

const COLUMN_SEPARATOR = sql`, `

// For a db.batch() right after a guarded UPDATE (e.g. `WHERE version = ?`): the row is
// inserted only when that UPDATE changed something, so a lost race never leaves an audit
// entry for a change that did not happen.
export function insertAuditLogAfterChange(db: Database, row: AuditLogRow) {
  const values: SQL[] = Object.keys(getTableColumns(auditLog)).map(
    (key) => sql`${row[key as keyof AuditLogRow] ?? null}`,
  )
  return db
    .insert(auditLog)
    .select(sql`SELECT ${sql.join(values, COLUMN_SEPARATOR)} WHERE changes() > 0`)
}
