import {
  type AcceptCostSuggestionsRequest,
  acceptCostSuggestionsResponseSchema,
  type BulkVariantEditRequest,
  bulkVariantEditResponseSchema,
  CATALOG_EDITOR_PATH,
  CATEGORIES_PATH,
  COST_SUGGESTIONS_ACCEPT_PATH,
  COST_SUGGESTIONS_PATH,
  type CreateCategoryRequest,
  type CreateOptionRequest,
  type CreateProductRequest,
  catalogEditorResponseSchema,
  catalogWriteResponseSchema,
  costSuggestionsResponseSchema,
  type GenerateVariantsRequest,
  generateVariantsResponseSchema,
  OPTION_GROUP_VALUES_PATH,
  OPTION_VALUE_ARCHIVE_PATH,
  optionWriteResponseSchema,
  PRODUCT_ARCHIVE_PATH,
  PRODUCT_PATH,
  PRODUCT_VARIANTS_GENERATE_PATH,
  PRODUCT_VARIANTS_PATH,
  PRODUCTS_PATH,
  toCatalogEditPath,
  type UpdateProductRequest,
} from "@workspace/contracts"
import type { KyInstance } from "ky"
import { EDIT_METHOD, sendCatalogEdit } from "./send-catalog-edit"

// Every Catálogo request. Edits answer saved or conflict (409); reads parse with zod.
export function createCatalogAdminGateway(api: KyInstance) {
  return {
    async readEditor(signal?: AbortSignal) {
      return catalogEditorResponseSchema.parse(
        await api.get(CATALOG_EDITOR_PATH, { signal }).json(),
      )
    },

    async readCostSuggestions(signal?: AbortSignal) {
      const body = await api.get(COST_SUGGESTIONS_PATH, { signal }).json()
      return costSuggestionsResponseSchema.parse(body)
    },

    createCategory: (body: CreateCategoryRequest) =>
      sendCatalogEdit(api, {
        method: EDIT_METHOD.post,
        path: CATEGORIES_PATH,
        body,
        response: catalogWriteResponseSchema,
      }),

    createProduct: (body: CreateProductRequest) =>
      sendCatalogEdit(api, {
        method: EDIT_METHOD.post,
        path: PRODUCTS_PATH,
        body,
        response: catalogWriteResponseSchema,
      }),

    updateProduct: (productId: string, body: UpdateProductRequest) =>
      sendCatalogEdit(api, {
        method: EDIT_METHOD.patch,
        path: toCatalogEditPath(PRODUCT_PATH, productId),
        body,
        response: catalogWriteResponseSchema,
      }),

    archiveProduct: (productId: string, version: number) =>
      sendCatalogEdit(api, {
        method: EDIT_METHOD.post,
        path: toCatalogEditPath(PRODUCT_ARCHIVE_PATH, productId),
        body: { version },
        response: catalogWriteResponseSchema,
      }),

    updateVariants: (productId: string, body: BulkVariantEditRequest) =>
      sendCatalogEdit(api, {
        method: EDIT_METHOD.put,
        path: toCatalogEditPath(PRODUCT_VARIANTS_PATH, productId),
        body,
        response: bulkVariantEditResponseSchema,
      }),

    createOptionValue: (groupId: string, body: CreateOptionRequest) =>
      sendCatalogEdit(api, {
        method: EDIT_METHOD.post,
        path: toCatalogEditPath(OPTION_GROUP_VALUES_PATH, groupId),
        body,
        response: optionWriteResponseSchema,
      }),

    archiveOptionValue: (valueId: string, productVersion: number) =>
      sendCatalogEdit(api, {
        method: EDIT_METHOD.post,
        path: toCatalogEditPath(OPTION_VALUE_ARCHIVE_PATH, valueId),
        body: { version: productVersion },
        response: optionWriteResponseSchema,
      }),

    generateVariants: (productId: string, body: GenerateVariantsRequest) =>
      sendCatalogEdit(api, {
        method: EDIT_METHOD.post,
        path: toCatalogEditPath(PRODUCT_VARIANTS_GENERATE_PATH, productId),
        body,
        response: generateVariantsResponseSchema,
      }),

    acceptCostSuggestions: (body: AcceptCostSuggestionsRequest) =>
      sendCatalogEdit(api, {
        method: EDIT_METHOD.post,
        path: COST_SUGGESTIONS_ACCEPT_PATH,
        body,
        response: acceptCostSuggestionsResponseSchema,
      }),
  }
}

export type CatalogAdminGateway = ReturnType<typeof createCatalogAdminGateway>
