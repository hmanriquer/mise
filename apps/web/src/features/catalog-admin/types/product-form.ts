import { catalogIdSchema, catalogNameSchema } from "@workspace/contracts"
import { z } from "zod"
import type { PRICE_FIELD } from "../constants/catalog-admin-settings"

// Pesos as the owner types them: "45", "45.5" or "45.50".
const MONEY_INPUT_PATTERN = /^\d+(?:\.\d{1,2})?$/
const EMPTY = ""

export const requiredMoneyInputSchema = z.string().trim().regex(MONEY_INPUT_PATTERN)

// Empty means unknown (an estimated cost can be cleared back to NULL).
export const optionalMoneyInputSchema = z
  .string()
  .trim()
  .refine((text) => text === EMPTY || MONEY_INPUT_PATTERN.test(text))

// Each of a variant's three values, keyed by variant id: one record per editor tab.
const byVariant = <Cell extends z.ZodType>(cell: Cell) => z.record(z.string(), cell)

export const productFormSchema = z.object({
  name: catalogNameSchema,
  categoryId: catalogIdSchema,
  isActive: z.boolean(),
  // Variants whose DiDi Food price the owner typed: only those example prices get confirmed.
  typedDidiPrices: z.array(catalogIdSchema),
  counter: byVariant(requiredMoneyInputSchema),
  didiFood: byVariant(requiredMoneyInputSchema),
  cost: byVariant(optionalMoneyInputSchema),
})

// Which of a variant's three values a cell edits (one per editor tab).
export type PriceField = (typeof PRICE_FIELD)[keyof typeof PRICE_FIELD]
export type VariantCells = Record<PriceField, string>
export type ProductFormValues = z.infer<typeof productFormSchema>

export const newProductFormSchema = z.object({
  name: catalogNameSchema,
  categoryId: catalogIdSchema,
  counter: requiredMoneyInputSchema,
  didiFood: optionalMoneyInputSchema,
})

export type NewProductFormValues = z.infer<typeof newProductFormSchema>

export const newOptionValueFormSchema = z.object({
  name: catalogNameSchema,
  counter: requiredMoneyInputSchema,
})

export type NewOptionValueFormValues = z.infer<typeof newOptionValueFormSchema>
