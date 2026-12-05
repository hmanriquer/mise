import { useStore } from "@tanstack/react-form"
import {
  type BusinessDate,
  EXPENSE_CATEGORY,
  type ExpenseCategory,
  LONG_TEXT_MAX_LENGTH,
  SHORT_TEXT_MAX_LENGTH,
} from "@workspace/contracts"
import { Field, FieldDescription, FieldLabel } from "@workspace/ui/components/field"
import { useId } from "react"
import { EXPENSE_CATEGORY_LABELS } from "@/features/dashboard"
import { EXPENSES_COPY } from "../../constants/copy"
import { ExpenseCategorySelect } from "../expense-category-select"
import { ExpenseAmountField } from "./expense-amount-field"
import { ExpenseDateField } from "./expense-date-field"
import { ExpenseTextField } from "./expense-text-field"
import type { ExpenseFormApi } from "./use-expense-form"

const COPY = EXPENSES_COPY.form
const CATEGORY_OPTIONS = Object.values(EXPENSE_CATEGORY).map((value) => ({
  value,
  label: EXPENSE_CATEGORY_LABELS[value],
}))

interface FieldMeta {
  isTouched: boolean
  errors: Array<{ message?: string } | undefined>
}

interface ExpenseFormFieldsProps {
  form: ExpenseFormApi
  today: BusinessDate
}

export function ExpenseFormFields({ form, today }: ExpenseFormFieldsProps) {
  const categoryId = useId()
  const submitted = useStore(form.store, (state) => state.submissionAttempts > 0)
  const shownErrors = (meta: FieldMeta) => (meta.isTouched || submitted ? meta.errors : [])

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <form.Field name="amount">
          {(field) => (
            <ExpenseAmountField
              value={field.state.value}
              onChange={field.handleChange}
              onBlur={field.handleBlur}
              errors={shownErrors(field.state.meta)}
            />
          )}
        </form.Field>
        <form.Field name="date">
          {(field) => (
            <ExpenseDateField
              value={field.state.value}
              today={today}
              onChange={field.handleChange}
            />
          )}
        </form.Field>
      </div>
      <form.Field name="category">
        {(field) => (
          <Field>
            <FieldLabel htmlFor={categoryId}>{COPY.category}</FieldLabel>
            <ExpenseCategorySelect<ExpenseCategory>
              id={categoryId}
              value={field.state.value}
              options={CATEGORY_OPTIONS}
              className="w-full"
              onValueChange={field.handleChange}
            />
            <FieldDescription>{COPY.categoryHint}</FieldDescription>
          </Field>
        )}
      </form.Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <form.Field name="description">
          {(field) => (
            <ExpenseTextField
              label={COPY.description}
              placeholder={COPY.descriptionPlaceholder}
              maxLength={LONG_TEXT_MAX_LENGTH}
              value={field.state.value}
              onChange={field.handleChange}
              onBlur={field.handleBlur}
              errors={shownErrors(field.state.meta)}
            />
          )}
        </form.Field>
        <form.Field name="supplier">
          {(field) => (
            <ExpenseTextField
              label={COPY.supplier}
              placeholder={COPY.supplierPlaceholder}
              maxLength={SHORT_TEXT_MAX_LENGTH}
              value={field.state.value}
              onChange={field.handleChange}
              onBlur={field.handleBlur}
              errors={shownErrors(field.state.meta)}
            />
          )}
        </form.Field>
      </div>
    </>
  )
}
