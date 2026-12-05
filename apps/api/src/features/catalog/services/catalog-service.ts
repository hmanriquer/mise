import type { CatalogResponse } from "@workspace/contracts"
import type { Clock } from "../../shared"
import { toCatalogVersion } from "../helpers/catalog-version"
import { toCatalogResponse } from "../helpers/to-catalog-response"
import type { CatalogRepository } from "../repositories/catalog-repository"

type CatalogServiceDependencies = {
  catalog: CatalogRepository
  clock: Clock
}

export function createCatalogService({ catalog, clock }: CatalogServiceDependencies) {
  return {
    // One small query: enough to answer a conditional GET without reading the menu.
    async readVersion(): Promise<string> {
      return toCatalogVersion(await catalog.readStamp())
    },

    async readCatalog(): Promise<CatalogResponse> {
      const { stamp, rows } = await catalog.readSnapshot()
      const version = await toCatalogVersion(stamp)
      return toCatalogResponse(rows, { version, generatedAt: clock.now() })
    },
  }
}

export type CatalogService = ReturnType<typeof createCatalogService>
