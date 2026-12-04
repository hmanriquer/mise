import { buildAuditLogRow } from "../helpers/build-audit-log-row"
import type { AuditLogRepository } from "../repositories/audit-log-repository"
import type { AuditEntry } from "../types/audit-entry"
import type { Clock, IdGenerator } from "../types/ports"

type AuditLogWriterDependencies = {
  repository: AuditLogRepository
  clock: Clock
  idGenerator: IdGenerator
}

export function createAuditLogWriter({
  repository,
  clock,
  idGenerator,
}: AuditLogWriterDependencies) {
  return {
    async record(entry: AuditEntry): Promise<void> {
      await repository.insert(
        buildAuditLogRow(entry, { id: idGenerator.next(), occurredAt: clock.now() }),
      )
    },
  }
}

export type AuditLogWriter = ReturnType<typeof createAuditLogWriter>
