import type {
  ArchiveRequest,
  CreateOptionRequest,
  OptionWriteResponse,
  UpdateOptionRequest,
} from "@workspace/contracts"
import type { IdGenerator } from "../../shared"
import { nextVersion, notFound, saved, stale } from "../helpers/edit-results"
import type {
  OptionOwner,
  OptionWriteRepository,
  ProductGuard,
} from "../repositories/option-write-repository"
import type { ProductWriteRepository } from "../repositories/product-write-repository"
import type { EditClock, EditResult } from "../types/edit-result"

type OptionEditDependencies = {
  options: OptionWriteRepository
  products: Pick<ProductWriteRepository, "findVersion">
  editClock: EditClock
  idGenerator: IdGenerator
}

type OptionResult = EditResult<OptionWriteResponse>

// Variant labels pick up renamed or reordered values on the next variant generation.
export function createOptionEditService({
  options,
  products,
  editClock,
  idGenerator,
}: OptionEditDependencies) {
  // Checks the product version the client read, then saves under it and bumps it.
  async function guarded(
    owner: OptionOwner | undefined,
    version: number,
    id: string,
    write: (guard: ProductGuard) => Promise<void>,
  ): Promise<OptionResult> {
    if (!owner) {
      return notFound()
    }
    if (owner.productVersion !== version) {
      return stale([owner.productId])
    }
    await write({ productId: owner.productId, version, editedAt: await editClock.now() })
    return saved({ id, productVersion: nextVersion(version) })
  }

  async function productOwner(productId: string): Promise<OptionOwner | undefined> {
    const productVersion = await products.findVersion(productId)
    return productVersion === undefined ? undefined : { productId, productVersion }
  }

  return {
    async createGroup(productId: string, request: CreateOptionRequest): Promise<OptionResult> {
      const { version, ...group } = request
      const id = idGenerator.next()
      return guarded(await productOwner(productId), version, id, (guard) =>
        options.insertGroup(guard, {
          id,
          productId,
          ...group,
          createdAt: guard.editedAt,
          updatedAt: guard.editedAt,
        }),
      )
    },

    async updateGroup(id: string, request: UpdateOptionRequest): Promise<OptionResult> {
      const { version, ...changes } = request
      return guarded(await options.findGroupOwner(id), version, id, (guard) =>
        options.updateGroup(guard, id, changes),
      )
    },

    // Archives its values and every variant made of them.
    async archiveGroup(id: string, request: ArchiveRequest): Promise<OptionResult> {
      return guarded(await options.findGroupOwner(id), request.version, id, (guard) =>
        options.archiveGroup(guard, id),
      )
    },

    async createValue(groupId: string, request: CreateOptionRequest): Promise<OptionResult> {
      const { version, ...value } = request
      const id = idGenerator.next()
      return guarded(await options.findGroupOwner(groupId), version, id, (guard) =>
        options.insertValue(guard, {
          id,
          optionGroupId: groupId,
          ...value,
          createdAt: guard.editedAt,
          updatedAt: guard.editedAt,
        }),
      )
    },

    async updateValue(id: string, request: UpdateOptionRequest): Promise<OptionResult> {
      const { version, ...changes } = request
      return guarded(await options.findValueOwner(id), version, id, (guard) =>
        options.updateValue(guard, id, changes),
      )
    },

    // Archives every variant made of the value; past orders keep their snapshot names.
    async archiveValue(id: string, request: ArchiveRequest): Promise<OptionResult> {
      return guarded(await options.findValueOwner(id), request.version, id, (guard) =>
        options.archiveValue(guard, id),
      )
    },
  }
}

export type OptionEditService = ReturnType<typeof createOptionEditService>
