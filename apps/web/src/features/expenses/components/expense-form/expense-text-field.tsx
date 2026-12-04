import { Field, FieldError, FieldLabel } from "@workspace/ui/components/field"
import { Input } from "@workspace/ui/components/input"
import { useId } from "react"
import type { ExpenseFieldControl } from "./types"

interface ExpenseTextFieldProps extends ExpenseFieldControl<string> {
  label: string
  placeholder: string
  maxLength: number
}

// Descripción and Proveedor.
export function ExpenseTextField({
  label,
  value,
  onChange,
  onBlur,
  errors,
  ...input
}: ExpenseTextFieldProps) {
  const id = useId()
  const invalid = errors.length > 0
  return (
    <Field data-invalid={invalid}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Input
        id={id}
        autoComplete="off"
        className="min-h-11"
        value={value}
        aria-invalid={invalid}
        onChange={(event) => onChange(event.target.value)}
        onBlur={onBlur}
        {...input}
      />
      <FieldError errors={errors} />
    </Field>
  )
}
