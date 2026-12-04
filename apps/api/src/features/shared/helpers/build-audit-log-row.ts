import type { AuditLogRow } from "../repositories/audit-log-repository"
import type { AuditEntry } from "../types/audit-entry"

// Lets a feature write its audit rows inside its own db.batch() instead of a separate insert.
export function buildAuditLogRow(
  entry: AuditEntry,
  stamp: { id: string; occurredAt: number },
): AuditLogRow {
  return {
    id: stamp.id,
    action: entry.action,
    entityType: entry.entityType ?? null,
    entityId: entry.entityId ?? null,
    details: entry.details ? JSON.stringify(entry.details) : null,
    occurredAt: stamp.occurredAt,
  }
}
