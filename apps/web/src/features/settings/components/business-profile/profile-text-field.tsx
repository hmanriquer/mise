import { Field, FieldDescription, FieldError, FieldLabel } from "@workspace/ui/components/field"
import { Input } from "@workspace/ui/components/input"
import { Textarea } from "@workspace/ui/components/textarea"
import { useId } from "react"

const NO_ERRORS = 0

interface ProfileTextFieldProps {
  label: string
  hint?: string
  maxLength: number
  value: string
  errors: ReadonlyArray<{ message?: string } | undefined>
  onChange: (value: string) => void
  onBlur: () => void
}

function useFieldState({ errors }: Pick<ProfileTextFieldProps, "errors">) {
  return { id: useId(), invalid: errors.length > NO_ERRORS }
}

function FieldFooter({ hint, errors }: Pick<ProfileTextFieldProps, "hint" | "errors">) {
  return (
    <>
      {hint === undefined ? null : <FieldDescription>{hint}</FieldDescription>}
      <FieldError errors={[...errors]} />
    </>
  )
}

// One line: the business name and tagline.
export function ProfileInputField({
  label,
  hint,
  errors,
  onChange,
  ...input
}: ProfileTextFieldProps) {
  const { id, invalid } = useFieldState({ errors })
  return (
    <Field data-invalid={invalid}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Input
        id={id}
        className="min-h-11"
        aria-invalid={invalid}
        onChange={(event) => onChange(event.target.value)}
        {...input}
      />
      <FieldFooter hint={hint} errors={errors} />
    </Field>
  )
}

// A few lines: the ticket header and footer.
export function ProfileTextareaField({
  label,
  hint,
  errors,
  onChange,
  ...textarea
}: ProfileTextFieldProps) {
  const { id, invalid } = useFieldState({ errors })
  return (
    <Field data-invalid={invalid}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Textarea
        id={id}
        className="min-h-16"
        aria-invalid={invalid}
        onChange={(event) => onChange(event.target.value)}
        {...textarea}
      />
      <FieldFooter hint={hint} errors={errors} />
    </Field>
  )
}
