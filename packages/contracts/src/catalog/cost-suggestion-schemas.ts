import { z } from "zod"
import { dateRangeQueryShape, isOrderedRange } from "../api/date-range-query"
import { costSourceSchema } from "../enums/cost-source"
import type { EnumValue } from "../enums/enum-values"
import { centsSchema } from "../money/money"
import { dateRangeSchema } from "../reports/report-period"
import { catalogIdSchema, catalogVersionSchema } from "./catalog-edit-common"
import {
  bulkVariantEditResponseSchema,
  CATALOG_BULK_EDIT_MAX_VARIANTS,
  hasUniqueVariantIds,
} from "./variant-edit-schemas"

// Under `${API_PATH_PREFIX}${API_VERSION_PREFIX}`.
export const COST_SUGGESTIONS_PATH = "/catalog/cost-suggestions"
export const COST_SUGGESTIONS_ACCEPT_PATH = "/catalog/cost-suggestions/accept"

export const COST_SUGGESTION_STATUS = {
  ready: "ready",
  insufficientData: "insufficient_data",
} as const

export type CostSuggestionStatus = EnumValue<typeof COST_SUGGESTION_STATUS>

// Both ends optional: `from` defaults to the first sale, `to` to today's business date.
export const costSuggestionsQuerySchema = z
  .object({
    from: dateRangeQueryShape.from.optional(),
    to: dateRangeQueryShape.to.optional(),
  })
  .refine(({ from, to }) => from === undefined || to === undefined || isOrderedRange({ from, to }))

export type CostSuggestionsQuery = z.infer<typeof costSuggestionsQuerySchema>

const countSchema = z.number().int().nonnegative()

export const costSuggestionProgressSchema = z.object({
  orderCount: countSchema,
  requiredOrders: countSchema,
  salesDays: countSchema,
  requiredDays: countSchema,
  supplySpendCents: centsSchema,
})

export type CostSuggestionProgress = z.infer<typeof costSuggestionProgressSchema>

export const costSuggestionSchema = z.object({
  variantId: catalogIdSchema,
  // The version to send back when accepting this suggestion.
  version: catalogVersionSchema,
  productName: z.string(),
  label: z.string(),
  currentCostCents: centsSchema.nullable(),
  costSource: costSourceSchema.nullable(),
  suggestedCostCents: centsSchema,
})

export type CostSuggestion = z.infer<typeof costSuggestionSchema>

export const costSuggestionsResponseSchema = z.discriminatedUnion("status", [
  z.object({
    status: z.literal(COST_SUGGESTION_STATUS.ready),
    range: dateRangeSchema,
    ratio: z.number().nonnegative(),
    supplySpendCents: centsSchema,
    revenueCents: centsSchema,
    suggestions: z.array(costSuggestionSchema),
  }),
  z.object({
    status: z.literal(COST_SUGGESTION_STATUS.insufficientData),
    range: dateRangeSchema,
    progress: costSuggestionProgressSchema,
  }),
])

export type CostSuggestionsResponse = z.infer<typeof costSuggestionsResponseSchema>

// The server applies exactly what is sent: a manual cost is only replaced when the owner
// selected it. All or nothing, like a bulk variant edit.
export const acceptCostSuggestionsRequestSchema = z.object({
  items: z
    .array(
      z.object({
        variantId: catalogIdSchema,
        version: catalogVersionSchema,
        costCents: centsSchema,
      }),
    )
    .min(1)
    .max(CATALOG_BULK_EDIT_MAX_VARIANTS)
    .refine(hasUniqueVariantIds),
})

export type AcceptCostSuggestionsRequest = z.infer<typeof acceptCostSuggestionsRequestSchema>

export const acceptCostSuggestionsResponseSchema = bulkVariantEditResponseSchema

export type AcceptCostSuggestionsResponse = z.infer<typeof acceptCostSuggestionsResponseSchema>
