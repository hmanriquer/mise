import { useForm } from "@tanstack/react-form"
import {
  type DeviceSummary,
  registerDeviceRequestSchema,
  SHORT_TEXT_MAX_LENGTH,
} from "@workspace/contracts"
import { Button } from "@workspace/ui/components/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import { Field, FieldError, FieldLabel } from "@workspace/ui/components/field"
import { Input } from "@workspace/ui/components/input"
import { SETTINGS_COPY } from "../../constants/copy"

const COPY = SETTINGS_COPY.devices
const LABEL_FIELD_ID = "this-device-label"
const NO_ERRORS = 0
const INVALID_LABEL_ERRORS = [{ message: SETTINGS_COPY.renameDevice.required }]

interface ThisDeviceCardProps {
  device: DeviceSummary
  // "Hoy, 21:16", or "Todavía no".
  lastSeen: string
  saving: boolean
  onSaveLabel: (label: string) => void
}

function DeviceFact({ term, value, large }: { term: string; value: string; large: boolean }) {
  return (
    <div className="rounded-2xl bg-muted px-4 py-3">
      <dt className="text-xs text-muted-foreground">{term}</dt>
      <dd className={large ? "font-heading text-2xl font-semibold" : "font-medium"}>{value}</dd>
    </div>
  )
}

// «Este dispositivo»: its name (editable), its folio letter and when it last came online.
export function ThisDeviceCard({ device, lastSeen, saving, onSaveLabel }: ThisDeviceCardProps) {
  const form = useForm({
    defaultValues: { label: device.label },
    validators: { onSubmit: registerDeviceRequestSchema },
    onSubmit: ({ value }) => onSaveLabel(value.label.trim()),
  })

  return (
    <Card className="self-start">
      <form
        className="flex flex-col gap-6"
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          form.handleSubmit()
        }}
      >
        <CardHeader>
          <CardTitle>{COPY.thisDevice}</CardTitle>
          <CardDescription>{COPY.thisDeviceDescription}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <form.Field name="label">
            {(field) => {
              const invalid = field.state.meta.errors.length > NO_ERRORS
              return (
                <Field data-invalid={invalid}>
                  <FieldLabel htmlFor={LABEL_FIELD_ID}>{COPY.label}</FieldLabel>
                  <Input
                    id={LABEL_FIELD_ID}
                    className="min-h-11"
                    maxLength={SHORT_TEXT_MAX_LENGTH}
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
          <dl className="grid grid-cols-2 gap-3 text-sm">
            <DeviceFact term={COPY.code} value={device.code} large />
            <DeviceFact term={COPY.lastSeen} value={lastSeen} large={false} />
          </dl>
        </CardContent>
        <CardFooter className="justify-end border-t">
          <Button type="submit" className="min-h-11" disabled={saving}>
            {COPY.saveLabel}
          </Button>
        </CardFooter>
      </form>
    </Card>
  )
}
