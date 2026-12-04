import { useForm } from "@tanstack/react-form"
import { type ExpenseFormValues, expenseFormSchema } from "../../types/expense-form"

// Zod checks every change and again on submit; onSubmit only ever gets valid values.
export function useExpenseForm(
  defaultValues: ExpenseFormValues,
  onSubmit: (values: ExpenseFormValues) => void,
) {
  return useForm({
    defaultValues,
    validators: { onChange: expenseFormSchema },
    onSubmit: ({ value }) => onSubmit(value),
  })
}

export type ExpenseFormApi = ReturnType<typeof useExpenseForm>
