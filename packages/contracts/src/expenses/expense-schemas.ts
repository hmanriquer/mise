import { z } from "zod"
import { dateRangeQueryShape, isOrderedRange } from "../api/date-range-query"
import { pageInfoSchema, pageNumberSchema } from "../api/pagination"
import { expenseCategorySchema } from "../enums/expense-category"
import { centsSchema } from "../money/money"
import { expenseCreatedEventSchema } from "../sync/sync-event-schemas"
import { EXPENSE_VERSION_QUERY_PARAM } from "./expense-paths"

export const EXPENSES_PAGE_SIZE = 50

const expenseFields = expenseCreatedEventSchema.shape
// Optimistic concurrency: every edit and delete sends the version it was loaded at.
const expenseVersionSchema = z.number().int().positive()

export const expenseSchema = z.object({
  id: z.string().min(1),
  deviceId: z.string().nullable(),
  category: expenseFields.category,
  amountCents: expenseFields.amountCents,
  description: expenseFields.description,
  supplier: expenseFields.supplier,
  spentAt: expenseFields.spentAt,
  businessDate: expenseFields.businessDate,
  version: expenseVersionSchema,
  createdAt: expenseFields.spentAt,
  updatedAt: expenseFields.spentAt,
})

export type Expense = z.infer<typeof expenseSchema>

// Newest spend first. Deleted expenses never appear.
export const expenseListQuerySchema = z
  .object({
    ...dateRangeQueryShape,
    category: expenseCategorySchema.optional(),
    page: pageNumberSchema,
  })
  .refine(isOrderedRange)

export type ExpenseListQuery = z.infer<typeof expenseListQuerySchema>

// Totals cover every expense that matches the query, not only the current page.
export const expenseTotalsSchema = z.object({
  totalCents: centsSchema,
  // One entry per category, in EXPENSE_CATEGORY order, zero when nothing was spent.
  byCategory: z.array(z.object({ category: expenseCategorySchema, amountCents: centsSchema })),
})

export type ExpenseTotals = z.infer<typeof expenseTotalsSchema>

export const expenseListResponseSchema = pageInfoSchema.extend({
  items: z.array(expenseSchema),
  totals: expenseTotalsSchema,
})

export type ExpenseListResponse = z.infer<typeof expenseListResponseSchema>

export const EXPENSE_EDITABLE_FIELDS = [
  "category",
  "amountCents",
  "description",
  "supplier",
  "spentAt",
] as const

export type ExpenseEditableField = (typeof EXPENSE_EDITABLE_FIELDS)[number]

// PATCH body. Same rules as ExpenseCreated: amount > 0 and at most EXPENSE_MAX_CENTS.
// `supplier: null` clears the supplier. The business date follows spentAt.
export const updateExpenseRequestSchema = expenseCreatedEventSchema
  .pick({ category: true, amountCents: true, description: true, supplier: true, spentAt: true })
  .partial()
  .extend({ version: expenseVersionSchema })
  .refine((request) => EXPENSE_EDITABLE_FIELDS.some((field) => request[field] !== undefined))

export type UpdateExpenseRequest = z.infer<typeof updateExpenseRequestSchema>

// DELETE answers 204 with no body.
export const deleteExpenseQuerySchema = z.object({
  [EXPENSE_VERSION_QUERY_PARAM]: z.coerce.number().pipe(expenseVersionSchema),
})

export type DeleteExpenseQuery = z.infer<typeof deleteExpenseQuerySchema>
