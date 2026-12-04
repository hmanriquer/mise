import {
  businessDateSchema,
  expenseCategorySchema,
  LONG_TEXT_MAX_LENGTH,
  SHORT_TEXT_MAX_LENGTH,
} from "@workspace/contracts"
import { z } from "zod"
import { EXPENSES_COPY } from "../constants/copy"
import { parseExpenseAmount } from "../helpers/expense-amount"

const ERRORS = EXPENSES_COPY.form.errors

// What "Registrar gasto" / "Editar gasto" edits, as typed. "Monto" stays text until saved.
export const expenseFormSchema = z.object({
  amount: z.string().refine((text) => parseExpenseAmount(text) !== null, ERRORS.amount),
  date: businessDateSchema,
  category: expenseCategorySchema,
  description: z
    .string()
    .trim()
    .min(1, ERRORS.description)
    .max(LONG_TEXT_MAX_LENGTH, ERRORS.descriptionTooLong),
  supplier: z.string().trim().max(SHORT_TEXT_MAX_LENGTH, ERRORS.supplierTooLong),
})

export type ExpenseFormValues = z.infer<typeof expenseFormSchema>
