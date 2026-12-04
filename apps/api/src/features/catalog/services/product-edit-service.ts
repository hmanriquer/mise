import type {
  ArchiveRequest,
  CatalogWriteResponse,
  CreateProductRequest,
  UpdateProductRequest,
} from "@workspace/contracts"
import { INITIAL_VERSION } from "@workspace/db"
import type { IdGenerator } from "../../shared"
import { missedUpdate, notFound, saved } from "../helpers/edit-results"
import { toNewPriceRows, toNewVariantRow } from "../helpers/new-variant-rows"
import type { CategoryWriteRepository } from "../repositories/category-write-repository"
import type { ProductWriteRepository } from "../repositories/product-write-repository"
import type { EditClock, EditResult } from "../types/edit-result"

type ProductEditDependencies = {
  products: ProductWriteRepository
  categories: Pick<CategoryWriteRepository, "findVersion">
  editClock: EditClock
  idGenerator: IdGenerator
}

type ProductResult = EditResult<CatalogWriteResponse>

// A product's only variant sits first in its list.
const FIRST_SORT_ORDER = 0

export function createProductEditService({
  products,
  categories,
  editClock,
  idGenerator,
}: ProductEditDependencies) {
  async function settle(id: string, newVersion: number | undefined): Promise<ProductResult> {
    if (newVersion !== undefined) {
      return saved({ id, version: newVersion })
    }
    return missedUpdate(id, await products.findVersion(id))
  }

  async function isMissingCategory(categoryId: string | undefined): Promise<boolean> {
    return categoryId !== undefined && (await categories.findVersion(categoryId)) === undefined
  }

  return {
    // Without option groups a product has exactly one variant, named after the product.
    async create(request: CreateProductRequest): Promise<ProductResult> {
      if (await isMissingCategory(request.categoryId)) {
        return notFound()
      }
      const id = idGenerator.next()
      const variantId = idGenerator.next()
      const editedAt = await editClock.now()
      const { prices, ...product } = request
      await products.insertWithVariant({
        product: { id, ...product, createdAt: editedAt, updatedAt: editedAt },
        variant: toNewVariantRow(
          { id: variantId, productId: id, label: request.name, sortOrder: FIRST_SORT_ORDER },
          editedAt,
        ),
        prices: toNewPriceRows(variantId, prices, editedAt),
      })
      return saved({ id, version: INITIAL_VERSION })
    },

    async update(id: string, request: UpdateProductRequest): Promise<ProductResult> {
      const { version, ...changes } = request
      if (await isMissingCategory(changes.categoryId)) {
        return notFound()
      }
      const editedAt = await editClock.now()
      return settle(id, await products.update(id, version, changes, editedAt))
    },

    // Orders keep pointing at its variants, so it is archived, never deleted.
    async archive(id: string, request: ArchiveRequest): Promise<ProductResult> {
      const editedAt = await editClock.now()
      return settle(id, await products.archive(id, request.version, editedAt))
    },
  }
}

export type ProductEditService = ReturnType<typeof createProductEditService>
