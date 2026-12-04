import { auditLog, type Database, expense, type SQL, type SQLiteColumn, sql } from "@workspace/db"
import type { AuditLogRow } from "../../shared"

function boundAs(value: unknown, column: SQLiteColumn) {
  return sql`${value}`.as(column.name)
}

// INSERT … SELECT: the audit row is written only while the guard still matches the expense.
// Run before the guarded UPDATE in the same db.batch() (one transaction), so a lost race
// leaves neither the change nor an audit entry for it. Keys follow audit_log's column order.
export function insertAuditWhere(db: Database, audit: AuditLogRow, guard: SQL | undefined) {
  return db.insert(auditLog).select(
    db
      .select({
        id: boundAs(audit.id, auditLog.id),
        action: boundAs(audit.action, auditLog.action),
        entityType: boundAs(audit.entityType, auditLog.entityType),
        entityId: boundAs(audit.entityId, auditLog.entityId),
        details: boundAs(audit.details, auditLog.details),
        occurredAt: boundAs(audit.occurredAt, auditLog.occurredAt),
      })
      .from(expense)
      .where(guard),
  )
}
