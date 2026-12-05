import { expenseCategorySchema, FIRST_PAGE } from "@workspace/contracts"
import { z } from "zod"
import { dashboardSearchSchema } from "@/features/dashboard"

// `/gastos?period=week&date=2026-11-16&category=supplies&page=2`: the same period as Tablero,
// plus the list's filter and page. A bad value falls back to its default.
export const expensesSearchSchema = dashboardSearchSchema.extend({
  category: expenseCategorySchema.optional().catch(undefined),
  page: z.number().int().min(FIRST_PAGE).optional().catch(undefined),
})

export type ExpensesSearch = z.infer<typeof expensesSearchSchema>
