import type { Clock } from "../../shared"
import { toEditTime } from "../helpers/edit-results"
import type { CatalogRepository } from "../repositories/catalog-repository"
import type { EditClock } from "../types/edit-result"

type EditClockDependencies = {
  clock: Clock
  catalog: Pick<CatalogRepository, "readStamp">
}

// One small query per save, so every save moves the catalog ETag.
export function createEditClock({ clock, catalog }: EditClockDependencies): EditClock {
  return {
    async now(): Promise<number> {
      const stamp = await catalog.readStamp()
      return toEditTime(clock.now(), stamp.lastUpdatedAt)
    },
  }
}
