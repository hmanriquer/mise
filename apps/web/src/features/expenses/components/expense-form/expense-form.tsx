import type { BusinessDate } from "@workspace/contracts"
import { FieldGroup } from "@workspace/ui/components/field"
import type { ReactNode } from "react"
import type { ExpenseFormValues } from "../../types/expense-form"
import { ExpenseFormFailure } from "./expense-form-failure"
import { ExpenseFormFields } from "./expense-form-fields"
import { ExpenseFormFooter, type ExpenseFormFooterProps } from "./expense-form-footer"
import { useExpenseForm } from "./use-expense-form"

interface ExpenseFormProps extends Omit<ExpenseFormFooterProps, "className"> {
  defaultValues: ExpenseFormValues
  today: BusinessDate
  // Shown above the fields: the 409 notice.
  notice?: ReactNode
  // Why the last save wrote nothing; null while there is nothing to say.
  failure: string | null
  footerClassName?: string
  onSubmit: (values: ExpenseFormValues) => void
}

// Remount it (key) to load other values: the reloaded expense after a 409.
export function ExpenseForm({
  defaultValues,
  today,
  notice,
  failure,
  footerClassName,
  onSubmit,
  ...footer
}: ExpenseFormProps) {
  const form = useExpenseForm(defaultValues, onSubmit)

  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault()
        void form.handleSubmit()
      }}
    >
      <FieldGroup className="gap-4">
        {notice}
        <ExpenseFormFields form={form} today={today} />
        {failure === null ? null : <ExpenseFormFailure message={failure} />}
      </FieldGroup>
      <ExpenseFormFooter className={footerClassName} {...footer} />
    </form>
  )
}
