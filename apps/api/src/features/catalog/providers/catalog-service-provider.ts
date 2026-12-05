import { type AppVariables, systemClock } from "../../shared"
import { createCatalogRepository } from "../repositories/catalog-repository"
import { createCatalogService } from "../services/catalog-service"

export function catalogServiceFrom(variables: AppVariables) {
  return createCatalogService({
    catalog: createCatalogRepository(variables.db),
    clock: systemClock,
  })
}
