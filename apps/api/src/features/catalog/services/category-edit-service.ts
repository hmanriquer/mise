import type {
  ArchiveRequest,
  CatalogWriteResponse,
  CreateCategoryRequest,
  UpdateCategoryRequest,
} from "@workspace/contracts"
import { INITIAL_VERSION } from "@workspace/db"
import type { IdGenerator } from "../../shared"
import { missedUpdate, saved } from "../helpers/edit-results"
import type { CategoryWriteRepository } from "../repositories/category-write-repository"
import type { EditClock, EditResult } from "../types/edit-result"

type CategoryEditDependencies = {
  categories: CategoryWriteRepository
  editClock: EditClock
  idGenerator: IdGenerator
}

type CategoryResult = EditResult<CatalogWriteResponse>

export function createCategoryEditService({
  categories,
  editClock,
  idGenerator,
}: CategoryEditDependencies) {
  async function settle(id: string, newVersion: number | undefined): Promise<CategoryResult> {
    if (newVersion !== undefined) {
      return saved({ id, version: newVersion })
    }
    return missedUpdate(id, await categories.findVersion(id))
  }

  return {
    async create(request: CreateCategoryRequest): Promise<CategoryResult> {
      const id = idGenerator.next()
      const editedAt = await editClock.now()
      await categories.insert({ id, ...request, createdAt: editedAt, updatedAt: editedAt })
      return saved({ id, version: INITIAL_VERSION })
    },

    async update(id: string, request: UpdateCategoryRequest): Promise<CategoryResult> {
      const { version, ...changes } = request
      const editedAt = await editClock.now()
      return settle(id, await categories.update(id, version, changes, editedAt))
    },

    // Hides the category and, with it, its products. Nothing is ever deleted.
    async archive(id: string, request: ArchiveRequest): Promise<CategoryResult> {
      const editedAt = await editClock.now()
      return settle(id, await categories.archive(id, request.version, editedAt))
    },
  }
}

export type CategoryEditService = ReturnType<typeof createCategoryEditService>
