import { PlusSignIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { useForm } from "@tanstack/react-form"
import { Button } from "@workspace/ui/components/button"
import { Field, FieldLabel } from "@workspace/ui/components/field"
import { Input } from "@workspace/ui/components/input"
import { useState } from "react"
import { CATALOG_ADMIN_COPY } from "../../constants/copy"
import { type NewOptionValueFormValues, newOptionValueFormSchema } from "../../types/product-form"
import { MoneyInput } from "../money-input"

const COPY = CATALOG_ADMIN_COPY.options
const DEFAULT_VALUES: NewOptionValueFormValues = { name: "", counter: "" }
const NO_ERRORS = 0

interface AddOptionValueFormProps {
  groupId: string
  disabled: boolean
  onAdd: (values: NewOptionValueFormValues) => void
}

// "Agregar valor": the value's name and the counter price its new variants start at.
export function AddOptionValueForm({ groupId, disabled, onAdd }: AddOptionValueFormProps) {
  const [open, setOpen] = useState(false)
  const form = useForm({
    defaultValues: DEFAULT_VALUES,
    validators: { onSubmit: newOptionValueFormSchema },
    onSubmit: ({ value }) => onAdd(value),
  })
  const nameId = `${groupId}-new-value`
  const priceId = `${groupId}-new-value-price`

  if (!open) {
    return (
      <Button
        variant="ghost"
        className="min-h-11"
        disabled={disabled}
        onClick={() => setOpen(true)}
      >
        <HugeiconsIcon icon={PlusSignIcon} strokeWidth={2} data-icon="inline-start" />
        {COPY.addValue}
      </Button>
    )
  }
  return (
    <form
      noValidate
      className="grid items-end gap-3 sm:grid-cols-[minmax(0,1fr)_12rem_auto]"
      onSubmit={(event) => {
        event.preventDefault()
        form.handleSubmit()
      }}
    >
      <form.Field name="name">
        {(field) => (
          <Field data-invalid={field.state.meta.errors.length > NO_ERRORS}>
            <FieldLabel htmlFor={nameId}>{COPY.valueName}</FieldLabel>
            <Input
              id={nameId}
              className="min-h-11"
              value={field.state.value}
              aria-invalid={field.state.meta.errors.length > NO_ERRORS}
              onChange={(event) => field.handleChange(event.target.value)}
            />
          </Field>
        )}
      </form.Field>
      <form.Field name="counter">
        {(field) => (
          <Field data-invalid={field.state.meta.errors.length > NO_ERRORS}>
            <FieldLabel htmlFor={priceId}>{COPY.newVariantsPrice}</FieldLabel>
            <MoneyInput
              id={priceId}
              value={field.state.value}
              invalid={field.state.meta.errors.length > NO_ERRORS}
              onChange={field.handleChange}
            />
          </Field>
        )}
      </form.Field>
      <Button type="submit" variant="outline" className="min-h-11" disabled={disabled}>
        {COPY.confirmAdd}
      </Button>
    </form>
  )
}
