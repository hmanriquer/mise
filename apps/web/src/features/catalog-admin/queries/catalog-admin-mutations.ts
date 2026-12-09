import { useMutation } from "@tanstack/react-query"
import type {
  CatalogEditorProduct,
  CatalogOptionGroup,
  CreateCategoryRequest,
  CreateProductRequest,
} from "@workspace/contracts"
import { addOptionValue, saveProduct } from "../helpers/save-catalog-edits"
import type { NewOptionValueFormValues, ProductFormValues } from "../types/product-form"
import { useCatalogAdminGateway, useRefreshCatalog } from "./catalog-admin-queries"

// Every edit reloads the editor afterwards, saved or not: a 409 shows the latest version.

export function useSaveProduct() {
  const gateway = useCatalogAdminGateway()
  return useMutation({
    mutationFn: ({
      product,
      values,
    }: {
      product: CatalogEditorProduct
      values: ProductFormValues
    }) => saveProduct(gateway, product, values),
    onSettled: useRefreshCatalog(),
  })
}

export function useSetProductActive() {
  const gateway = useCatalogAdminGateway()
  return useMutation({
    mutationFn: async ({
      product,
      isActive,
    }: {
      product: CatalogEditorProduct
      isActive: boolean
    }) => (await gateway.updateProduct(product.id, { version: product.version, isActive })).outcome,
    onSettled: useRefreshCatalog(),
  })
}

export function useArchiveProduct() {
  const gateway = useCatalogAdminGateway()
  return useMutation({
    mutationFn: async (product: CatalogEditorProduct) =>
      (await gateway.archiveProduct(product.id, product.version)).outcome,
    onSettled: useRefreshCatalog(),
  })
}

export function useCreateProduct() {
  const gateway = useCatalogAdminGateway()
  return useMutation({
    mutationFn: async (request: CreateProductRequest) =>
      (await gateway.createProduct(request)).outcome,
    onSettled: useRefreshCatalog(),
  })
}

export function useCreateCategory() {
  const gateway = useCatalogAdminGateway()
  return useMutation({
    mutationFn: async (request: CreateCategoryRequest) =>
      (await gateway.createCategory(request)).outcome,
    onSettled: useRefreshCatalog(),
  })
}

interface AddOptionValueInput {
  product: CatalogEditorProduct
  group: CatalogOptionGroup
  values: NewOptionValueFormValues
}

export function useAddOptionValue() {
  const gateway = useCatalogAdminGateway()
  return useMutation({
    mutationFn: ({ product, group, values }: AddOptionValueInput) =>
      addOptionValue(gateway, product, group, values),
    onSettled: useRefreshCatalog(),
  })
}

export function useRemoveOptionValue() {
  const gateway = useCatalogAdminGateway()
  return useMutation({
    mutationFn: async ({ product, valueId }: { product: CatalogEditorProduct; valueId: string }) =>
      (await gateway.archiveOptionValue(valueId, product.version)).outcome,
    onSettled: useRefreshCatalog(),
  })
}
