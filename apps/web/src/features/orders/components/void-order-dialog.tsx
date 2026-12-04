import { useForm } from "@tanstack/react-form"
import { LONG_TEXT_MAX_LENGTH, orderVoidedEventSchema } from "@workspace/contracts"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@workspace/ui/components/alert-dialog"
import { Button } from "@workspace/ui/components/button"
import { Field, FieldDescription, FieldError, FieldLabel } from "@workspace/ui/components/field"
import { Textarea } from "@workspace/ui/components/textarea"
import { cn } from "@workspace/ui/lib/utils"
import { z } from "zod"
import { DESTRUCTIVE_OUTLINE_CLASS } from "@/features/shared"
import { ORDERS_COPY } from "../constants/copy"

const COPY = ORDERS_COPY.void
const REASON_FIELD_ID = "void-reason"
const NO_ERRORS = 0
const REASON_ERRORS = [{ message: COPY.reasonRequired }]
// The same rule the server applies to OrderVoided: required, not blank, at most 280 characters.
const voidFormSchema = z.object({ reason: orderVoidedEventSchema.shape.reason })

interface VoidOrderDialogProps {
  folio: string
  submitting: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: (reason: string) => void
}

// Mounted while it is open, so every void starts with an empty reason.
export function VoidOrderDialog({
  folio,
  submitting,
  onOpenChange,
  onConfirm,
}: VoidOrderDialogProps) {
  const form = useForm({
    defaultValues: { reason: "" },
    validators: { onSubmit: voidFormSchema },
    onSubmit: ({ value }) => onConfirm(value.reason.trim()),
  })

  return (
    <AlertDialog open onOpenChange={onOpenChange}>
      <AlertDialogContent className="data-[size=default]:sm:max-w-lg">
        <form
          className="grid gap-6"
          noValidate
          onSubmit={(event) => {
            event.preventDefault()
            void form.handleSubmit()
          }}
        >
          <AlertDialogHeader>
            <AlertDialogTitle>{COPY.title(folio)}</AlertDialogTitle>
            <AlertDialogDescription>{COPY.body}</AlertDialogDescription>
          </AlertDialogHeader>
          <form.Field name="reason">
            {(field) => {
              const invalid = field.state.meta.errors.length > NO_ERRORS
              return (
                <Field data-invalid={invalid}>
                  <FieldLabel htmlFor={REASON_FIELD_ID}>{COPY.reason}</FieldLabel>
                  <div className="flex flex-wrap gap-2">
                    {COPY.quickReasons.map((reason) => (
                      <Button
                        key={reason}
                        type="button"
                        variant={field.state.value === reason ? "secondary" : "outline"}
                        className="min-h-11"
                        onClick={() => field.handleChange(reason)}
                      >
                        {reason}
                      </Button>
                    ))}
                  </div>
                  <Textarea
                    id={REASON_FIELD_ID}
                    name={field.name}
                    required
                    maxLength={LONG_TEXT_MAX_LENGTH}
                    className="min-h-20"
                    value={field.state.value}
                    aria-invalid={invalid}
                    onChange={(event) => field.handleChange(event.target.value)}
                    onBlur={field.handleBlur}
                  />
                  <FieldDescription>{COPY.reasonHint(LONG_TEXT_MAX_LENGTH)}</FieldDescription>
                  <FieldError errors={invalid ? REASON_ERRORS : []} />
                </Field>
              )
            }}
          </form.Field>
          <AlertDialogFooter>
            <AlertDialogCancel className="min-h-11">{COPY.cancel}</AlertDialogCancel>
            <Button
              type="submit"
              variant="outline"
              className={cn("min-h-11", DESTRUCTIVE_OUTLINE_CLASS)}
              disabled={submitting}
            >
              {COPY.confirm}
            </Button>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  )
}
