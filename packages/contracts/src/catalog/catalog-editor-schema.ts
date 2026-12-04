import { z } from "zod"
import { catalogVersionSchema } from "./catalog-edit-common"
import { catalogCategorySchema, catalogProductSchema, catalogVariantSchema } from "./catalog-schema"

// Under `${API_PATH_PREFIX}${API_VERSION_PREFIX}`. The owner's view of the catalog for
// Catálogo: every row that is not archived (inactive ones too), each with the version an
// edit must send back. Devices keep selling from the ETag-cached CATALOG_PATH instead.
export const CATALOG_EDITOR_PATH = "/catalog/editor"

export const catalogEditorCategorySchema = catalogCategorySchema.extend({
  isActive: z.boolean(),
  version: catalogVersionSchema,
})

export const catalogEditorVariantSchema = catalogVariantSchema.extend({
  version: catalogVersionSchema,
})

export const catalogEditorProductSchema = catalogProductSchema.extend({
  isActive: z.boolean(),
  version: catalogVersionSchema,
  variants: z.array(catalogEditorVariantSchema),
})

// Every array is in sort order; products follow their category's order.
export const catalogEditorResponseSchema = z.object({
  categories: z.array(catalogEditorCategorySchema),
  products: z.array(catalogEditorProductSchema),
})

export type CatalogEditorCategory = z.infer<typeof catalogEditorCategorySchema>
export type CatalogEditorVariant = z.infer<typeof catalogEditorVariantSchema>
export type CatalogEditorProduct = z.infer<typeof catalogEditorProductSchema>
export type CatalogEditorResponse = z.infer<typeof catalogEditorResponseSchema>
