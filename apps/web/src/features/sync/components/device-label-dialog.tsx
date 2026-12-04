import { Alert02Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { useForm } from "@tanstack/react-form"
import { type RegisterDeviceRequest, registerDeviceRequestSchema } from "@workspace/contracts"
import { Alert, AlertDescription } from "@workspace/ui/components/alert"
import { Button } from "@workspace/ui/components/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog"
import { Field, FieldError, FieldGroup, FieldLabel } from "@workspace/ui/components/field"
import { Input } from "@workspace/ui/components/input"
import { Spinner } from "@workspace/ui/components/spinner"
import { SYNC_FEATURE_COPY } from "../constants/copy"

const COPY = SYNC_FEATURE_COPY.deviceRegistration
const LABEL_FIELD_ID = "device-label"
const NO_ERRORS = 0
const INVALID_LABEL_ERRORS = [{ message: COPY.invalidLabel }]
const DEFAULT_VALUES: RegisterDeviceRequest = { label: COPY.defaultLabel }

interface DeviceLabelDialogProps {
  open: boolean
  saving: boolean
  failure: string | null
  onSubmit: (label: string) => void
}

// Not dismissible: a device needs its code before it can record a sale.
export function DeviceLabelDialog({ open, saving, failure, onSubmit }: DeviceLabelDialogProps) {
  const form = useForm({
    defaultValues: DEFAULT_VALUES,
    validators: { onSubmit: registerDeviceRequestSchema },
    onSubmit: ({ value }) => onSubmit(value.label.trim()),
  })

  return (
    <Dialog open={open}>
      <DialogContent showCloseButton={false}>
        <form
          className="flex flex-col gap-6"
          noValidate
          onSubmit={(event) => {
            event.preventDefault()
            form.handleSubmit()
          }}
        >
          <DialogHeader>
            <DialogTitle>{COPY.title}</DialogTitle>
            <DialogDescription>{COPY.description}</DialogDescription>
          </DialogHeader>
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
          {failure === null ? null : (
            <Alert variant="destructive">
              <HugeiconsIcon icon={Alert02Icon} strokeWidth={2} />
              <AlertDescription>{failure}</AlertDescription>
            </Alert>
          )}
          <DialogFooter>
            <Button type="submit" className="min-h-11" disabled={saving}>
              {saving ? <Spinner aria-label={COPY.saving} data-icon="inline-start" /> : null}
              {COPY.submit}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
