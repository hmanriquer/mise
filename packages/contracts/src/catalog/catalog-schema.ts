import { z } from "zod"
import { channelSchema } from "../enums/channel"
import { costSourceSchema } from "../enums/cost-source"
import { centsSchema } from "../money/money"

const idSchema = z.string().min(1)
const nameSchema = z.string().min(1)
const sortOrderSchema = z.number().int()
const epochMsSchema = z.number().int().nonnegative()

export const catalogCategorySchema = z.object({
  id: idSchema,
  name: nameSchema,
  sortOrder: sortOrderSchema,
})

export const catalogOptionValueSchema = z.object({
  id: idSchema,
  name: nameSchema,
  sortOrder: sortOrderSchema,
})

export const catalogOptionGroupSchema = z.object({
  id: idSchema,
  name: nameSchema,
  sortOrder: sortOrderSchema,
  values: z.array(catalogOptionValueSchema),
})

// An absent channel key means the variant is not sold on that channel.
export const channelPricesSchema = z.partialRecord(channelSchema, centsSchema)

export const catalogVariantSchema = z.object({
  id: idSchema,
  label: nameSchema,
  sortOrder: sortOrderSchema,
  // One value per option group, in the product's option group order.
  optionValueIds: z.array(idSchema),
  // NULL means the cost is unknown.
  estimatedCostCents: centsSchema.nullable(),
  costSource: costSourceSchema.nullable(),
  prices: channelPricesSchema,
  // Channels whose price is still an example (DiDi Food until the client sends its list).
  placeholderPrices: z.array(channelSchema),
})

export const catalogProductSchema = z.object({
  id: idSchema,
  categoryId: idSchema,
  name: nameSchema,
  sortOrder: sortOrderSchema,
  optionGroups: z.array(catalogOptionGroupSchema),
  variants: z.array(catalogVariantSchema),
})

// Every array is in sort order; products follow their category's order.
export const catalogResponseSchema = z.object({
  version: z.string().min(1),
  generatedAt: epochMsSchema,
  categories: z.array(catalogCategorySchema),
  products: z.array(catalogProductSchema),
})

export type CatalogCategory = z.infer<typeof catalogCategorySchema>
export type CatalogOptionValue = z.infer<typeof catalogOptionValueSchema>
export type CatalogOptionGroup = z.infer<typeof catalogOptionGroupSchema>
export type ChannelPrices = z.infer<typeof channelPricesSchema>
export type CatalogVariant = z.infer<typeof catalogVariantSchema>
export type CatalogProduct = z.infer<typeof catalogProductSchema>
export type CatalogResponse = z.infer<typeof catalogResponseSchema>
