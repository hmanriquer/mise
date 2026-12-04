import { z } from "zod"
import { CHANNEL } from "../enums/channel"
import { centsSchema } from "../money/money"
import {
  catalogIdSchema,
  catalogNameSchema,
  catalogSortOrderSchema,
  catalogVersionSchema,
  hasAnyEditField,
} from "./catalog-edit-common"

export const createCategoryRequestSchema = z.object({
  name: catalogNameSchema,
  sortOrder: catalogSortOrderSchema,
})

export const updateCategoryRequestSchema = z
  .object({
    version: catalogVersionSchema,
    name: catalogNameSchema.optional(),
    sortOrder: catalogSortOrderSchema.optional(),
    isActive: z.boolean().optional(),
  })
  .refine((body) => hasAnyEditField([body.name, body.sortOrder, body.isActive]))

// Prices of a variant the server creates. Without a DiDi Food price, DiDi gets a placeholder
// equal to the counter price, as the seed does, until the client sends its real list.
export const newVariantPricesSchema = z.object({
  [CHANNEL.counter]: centsSchema,
  [CHANNEL.didiFood]: centsSchema.optional(),
})

// A new product starts without option groups, so with exactly one variant at these prices.
export const createProductRequestSchema = z.object({
  categoryId: catalogIdSchema,
  name: catalogNameSchema,
  sortOrder: catalogSortOrderSchema,
  prices: newVariantPricesSchema,
})

export const updateProductRequestSchema = z
  .object({
    version: catalogVersionSchema,
    categoryId: catalogIdSchema.optional(),
    name: catalogNameSchema.optional(),
    sortOrder: catalogSortOrderSchema.optional(),
    isActive: z.boolean().optional(),
  })
  .refine((body) => hasAnyEditField([body.categoryId, body.name, body.sortOrder, body.isActive]))

// Option groups and values belong to their product: every edit sends the product's version
// and bumps it, so two clients editing the same product's options conflict.
export const createOptionRequestSchema = z.object({
  version: catalogVersionSchema,
  name: catalogNameSchema,
  sortOrder: catalogSortOrderSchema,
})

export const updateOptionRequestSchema = z
  .object({
    version: catalogVersionSchema,
    name: catalogNameSchema.optional(),
    sortOrder: catalogSortOrderSchema.optional(),
  })
  .refine((body) => hasAnyEditField([body.name, body.sortOrder]))

export const optionWriteResponseSchema = z.object({
  id: catalogIdSchema,
  productVersion: catalogVersionSchema,
})

export type CreateCategoryRequest = z.infer<typeof createCategoryRequestSchema>
export type UpdateCategoryRequest = z.infer<typeof updateCategoryRequestSchema>
export type NewVariantPrices = z.infer<typeof newVariantPricesSchema>
export type CreateProductRequest = z.infer<typeof createProductRequestSchema>
export type UpdateProductRequest = z.infer<typeof updateProductRequestSchema>
export type CreateOptionRequest = z.infer<typeof createOptionRequestSchema>
export type UpdateOptionRequest = z.infer<typeof updateOptionRequestSchema>
export type OptionWriteResponse = z.infer<typeof optionWriteResponseSchema>
