import { Field, FieldError, FieldLabel } from "@workspace/ui/components/field"
import { Input } from "@workspace/ui/components/input"

const NO_ERRORS = 0

interface CredentialInputFieldProps {
  id: string
  label: string
  type: "email" | "password"
  autoComplete: string
  value: string
  errors: ReadonlyArray<{ message?: string } | undefined>
  onChange: (value: string) => void
  onBlur: () => void
}

export function CredentialInputField({
  id,
  label,
  type,
  autoComplete,
  value,
  errors,
  onChange,
  onBlur,
}: CredentialInputFieldProps) {
  const invalid = errors.length > NO_ERRORS

  return (
    <Field data-invalid={invalid}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Input
        id={id}
        name={id}
        type={type}
        autoComplete={autoComplete}
        className="min-h-11"
        value={value}
        aria-invalid={invalid}
        onChange={(event) => onChange(event.target.value)}
        onBlur={onBlur}
      />
      <FieldError errors={[...errors]} />
    </Field>
  )
}
