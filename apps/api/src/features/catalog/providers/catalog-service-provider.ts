import { type AppVariables, systemClock } from "../../shared"
import { createCatalogEditorRepository } from "../repositories/catalog-editor-repository"
import { createCatalogRepository } from "../repositories/catalog-repository"
import { createCatalogEditorService } from "../services/catalog-editor-service"
import { createCatalogService } from "../services/catalog-service"

export function catalogServiceFrom(variables: AppVariables) {
  return createCatalogService({
    catalog: createCatalogRepository(variables.db),
    clock: systemClock,
  })
}

export function catalogEditorServiceFrom(variables: AppVariables) {
  return createCatalogEditorService({ editor: createCatalogEditorRepository(variables.db) })
}
