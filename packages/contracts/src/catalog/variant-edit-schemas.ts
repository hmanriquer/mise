import { z } from "zod"
import { CHANNEL } from "../enums/channel"
import { centsSchema } from "../money/money"
import { catalogIdSchema, catalogVersionSchema, hasAnyEditField } from "./catalog-edit-common"
import { newVariantPricesSchema } from "./catalog-edit-schemas"

// A matrix product has at most this many variants in one bulk save (the Banderilla has 20).
export const CATALOG_BULK_EDIT_MAX_VARIANTS = 100

const priceFields = {
  [CHANNEL.counter]: centsSchema.optional(),
  // Setting it confirms the real DiDi Food price, so it stops being a placeholder.
  [CHANNEL.didiFood]: centsSchema.optional(),
}

export const updateVariantPricesRequestSchema = z
  .object({ version: catalogVersionSchema, ...priceFields })
  .refine((body) => hasAnyEditField([body.counter, body.didi_food]))

// NULL clears a known cost back to unknown; a number is a manual cost.
export const updateVariantCostRequestSchema = z.object({
  version: catalogVersionSchema,
  costCents: centsSchema.nullable(),
})

// One entry per variant: a repeated id would make the save ambiguous.
export function hasUniqueVariantIds(items: readonly { variantId: string }[]): boolean {
  return new Set(items.map((item) => item.variantId)).size === items.length
}

export const variantEditSchema = z
  .object({
    variantId: catalogIdSchema,
    version: catalogVersionSchema,
    ...priceFields,
    costCents: centsSchema.nullable().optional(),
  })
  .refine((edit) => hasAnyEditField([edit.counter, edit.didi_food, edit.costCents]))

// All or nothing: one stale version and no variant is saved.
export const bulkVariantEditRequestSchema = z.object({
  variants: z
    .array(variantEditSchema)
    .min(1)
    .max(CATALOG_BULK_EDIT_MAX_VARIANTS)
    .refine(hasUniqueVariantIds),
})

export const bulkVariantEditResponseSchema = z.object({
  variants: z.array(z.object({ id: catalogIdSchema, version: catalogVersionSchema })),
})

// `prices` price only the variants this call creates; kept variants keep theirs.
export const generateVariantsRequestSchema = z.object({
  version: catalogVersionSchema,
  prices: newVariantPricesSchema,
})

export const generateVariantsResponseSchema = z.object({
  productVersion: catalogVersionSchema,
  createdIds: z.array(catalogIdSchema),
  keptIds: z.array(catalogIdSchema),
  archivedIds: z.array(catalogIdSchema),
})

export type UpdateVariantPricesRequest = z.infer<typeof updateVariantPricesRequestSchema>
export type UpdateVariantCostRequest = z.infer<typeof updateVariantCostRequestSchema>
export type VariantEdit = z.infer<typeof variantEditSchema>
export type BulkVariantEditRequest = z.infer<typeof bulkVariantEditRequestSchema>
export type BulkVariantEditResponse = z.infer<typeof bulkVariantEditResponseSchema>
export type GenerateVariantsRequest = z.infer<typeof generateVariantsRequestSchema>
export type GenerateVariantsResponse = z.infer<typeof generateVariantsResponseSchema>
