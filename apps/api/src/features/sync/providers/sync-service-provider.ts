import { type AppVariables, randomIdGenerator, systemClock } from "../../shared"
import { createSyncReadRepository } from "../repositories/sync-read-repository"
import { createSyncWriteRepository } from "../repositories/sync-write-repository"
import { createSyncService } from "../services/sync-service"

export function syncServiceFrom(variables: Pick<AppVariables, "db">) {
  return createSyncService({
    reader: createSyncReadRepository(variables.db),
    writer: createSyncWriteRepository(variables.db),
    clock: systemClock,
    idGenerator: randomIdGenerator,
  })
}
