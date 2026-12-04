import type { Database } from "@workspace/db"
import { type AppVariables, randomIdGenerator, systemClock } from "../../shared"
import { createCatalogRepository } from "../repositories/catalog-repository"
import { createCategoryWriteRepository } from "../repositories/category-write-repository"
import { createOptionWriteRepository } from "../repositories/option-write-repository"
import { createProductWriteRepository } from "../repositories/product-write-repository"
import { createVariantEditRepository } from "../repositories/variant-edit-repository"
import { createVariantGenerationRepository } from "../repositories/variant-generation-repository"
import { createCategoryEditService } from "../services/category-edit-service"
import { createEditClock } from "../services/edit-clock"
import { createOptionEditService } from "../services/option-edit-service"
import { createProductEditService } from "../services/product-edit-service"
import { createVariantEditService } from "../services/variant-edit-service"
import { createVariantGenerationService } from "../services/variant-generation-service"

type EditVariables = Pick<AppVariables, "db">

function editPorts(db: Database) {
  return {
    editClock: createEditClock({ clock: systemClock, catalog: createCatalogRepository(db) }),
    idGenerator: randomIdGenerator,
  }
}

export function categoryEditServiceFrom({ db }: EditVariables) {
  return createCategoryEditService({
    categories: createCategoryWriteRepository(db),
    ...editPorts(db),
  })
}

export function productEditServiceFrom({ db }: EditVariables) {
  return createProductEditService({
    products: createProductWriteRepository(db),
    categories: createCategoryWriteRepository(db),
    ...editPorts(db),
  })
}

export function optionEditServiceFrom({ db }: EditVariables) {
  return createOptionEditService({
    options: createOptionWriteRepository(db),
    products: createProductWriteRepository(db),
    ...editPorts(db),
  })
}

export function variantEditServiceFrom({ db }: EditVariables) {
  return createVariantEditService({ variants: createVariantEditRepository(db), ...editPorts(db) })
}

export function variantGenerationServiceFrom({ db }: EditVariables) {
  return createVariantGenerationService({
    generation: createVariantGenerationRepository(db),
    ...editPorts(db),
  })
}
