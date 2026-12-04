import { Field, FieldLabel } from "@workspace/ui/components/field"
import { Input } from "@workspace/ui/components/input"
import { Textarea } from "@workspace/ui/components/textarea"
import { useId } from "react"

interface CheckoutTextFieldProps {
  label: string
  placeholder: string
  maxLength: number
  value: string
  onChange: (value: string) => void
}

// An optional one-line field: Folio DiDi, Nombre del cliente.
export function CheckoutInputField({ label, onChange, ...input }: CheckoutTextFieldProps) {
  const id = useId()
  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Input
        id={id}
        autoComplete="off"
        className="min-h-11"
        onChange={(event) => onChange(event.target.value)}
        {...input}
      />
    </Field>
  )
}

// Nota para cocina: it prints on the kitchen ticket.
export function CheckoutTextareaField({ label, onChange, ...textarea }: CheckoutTextFieldProps) {
  const id = useId()
  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Textarea id={id} onChange={(event) => onChange(event.target.value)} {...textarea} />
    </Field>
  )
}
