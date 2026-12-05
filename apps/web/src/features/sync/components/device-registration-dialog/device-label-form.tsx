import { useForm } from "@tanstack/react-form"
import { type RegisterDeviceRequest, registerDeviceRequestSchema } from "@workspace/contracts"
import { Button } from "@workspace/ui/components/button"
import { DialogFooter } from "@workspace/ui/components/dialog"
import { Field, FieldError, FieldGroup, FieldLabel } from "@workspace/ui/components/field"
import { Input } from "@workspace/ui/components/input"
import { Spinner } from "@workspace/ui/components/spinner"
import { SYNC_FEATURE_COPY } from "../../constants/copy"

const COPY = SYNC_FEATURE_COPY.deviceRegistration
const LABEL_FIELD_ID = "device-label"
const NO_ERRORS = 0
const INVALID_LABEL_ERRORS = [{ message: COPY.invalidLabel }]
const DEFAULT_VALUES: RegisterDeviceRequest = { label: COPY.defaultLabel }

interface DeviceLabelFormProps {
  disabled: boolean
  saving: boolean
  onSubmit: (label: string) => void
}

// "Registrar como nuevo dispositivo": a label and the next free letter.
export function DeviceLabelForm({ disabled, saving, onSubmit }: DeviceLabelFormProps) {
  const form = useForm({
    defaultValues: DEFAULT_VALUES,
    validators: { onSubmit: registerDeviceRequestSchema },
    onSubmit: ({ value }) => onSubmit(value.label.trim()),
  })

  return (
    <form
      className="flex flex-col gap-6"
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        form.handleSubmit()
      }}
    >
      <FieldGroup>
        <form.Field name="label">
          {(field) => {
            const invalid = field.state.meta.errors.length > NO_ERRORS
            return (
              <Field data-invalid={invalid}>
                <FieldLabel htmlFor={LABEL_FIELD_ID}>{COPY.label}</FieldLabel>
                <Input
                  id={LABEL_FIELD_ID}
                  name={field.name}
                  className="min-h-11"
                  value={field.state.value}
                  aria-invalid={invalid}
                  onChange={(event) => field.handleChange(event.target.value)}
                  onBlur={field.handleBlur}
                />
                <FieldError errors={invalid ? INVALID_LABEL_ERRORS : []} />
              </Field>
            )
          }}
        </form.Field>
      </FieldGroup>
      <DialogFooter>
        <Button type="submit" className="min-h-11" disabled={disabled}>
          {saving ? <Spinner aria-label={COPY.saving} data-icon="inline-start" /> : null}
          {COPY.submit}
        </Button>
      </DialogFooter>
    </form>
  )
}
