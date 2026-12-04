import { useForm } from "@tanstack/react-form"
import { SHORT_TEXT_MAX_LENGTH } from "@workspace/contracts"
import { Button } from "@workspace/ui/components/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog"
import { Field, FieldError, FieldLabel } from "@workspace/ui/components/field"
import { Input } from "@workspace/ui/components/input"
import { useId } from "react"
import { z } from "zod"

const NO_ERRORS = 0
const MIN_NAME_LENGTH = 1

export interface RenameDialogCopy {
  title: string
  description: string
  label: string
  required: string
  save: string
  cancel: string
}

interface RenameDialogProps {
  copy: RenameDialogCopy
  // The current name; null keeps the dialog closed.
  currentName: string | null
  saving: boolean
  onSave: (name: string) => void
  onCancel: () => void
}

function renameFormSchema(required: string) {
  return z.object({
    name: z.string().trim().min(MIN_NAME_LENGTH, { error: required }).max(SHORT_TEXT_MAX_LENGTH),
  })
}

function RenameForm({ copy, currentName, saving, onSave, onCancel }: RenameDialogProps) {
  const id = useId()
  const form = useForm({
    defaultValues: { name: currentName ?? "" },
    validators: { onSubmit: renameFormSchema(copy.required) },
    onSubmit: ({ value }) => onSave(value.name.trim()),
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
      <DialogHeader>
        <DialogTitle>{copy.title}</DialogTitle>
        <DialogDescription>{copy.description}</DialogDescription>
      </DialogHeader>
      <form.Field name="name">
        {(field) => {
          const invalid = field.state.meta.errors.length > NO_ERRORS
          return (
            <Field data-invalid={invalid}>
              <FieldLabel htmlFor={id}>{copy.label}</FieldLabel>
              <Input
                id={id}
                className="min-h-11"
                maxLength={SHORT_TEXT_MAX_LENGTH}
                value={field.state.value}
                aria-invalid={invalid}
                onChange={(event) => field.handleChange(event.target.value)}
                onBlur={field.handleBlur}
              />
              <FieldError errors={field.state.meta.errors} />
            </Field>
          )
        }}
      </form.Field>
      <DialogFooter>
        <Button type="button" variant="outline" className="min-h-11" onClick={onCancel}>
          {copy.cancel}
        </Button>
        <Button type="submit" className="min-h-11" disabled={saving}>
          {copy.save}
        </Button>
      </DialogFooter>
    </form>
  )
}

// A short name for a device or a passkey: Renombrar opens it, Guardar sends it.
export function RenameDialog(props: RenameDialogProps) {
  return (
    <Dialog
      open={props.currentName !== null}
      onOpenChange={(open) => (open ? undefined : props.onCancel())}
    >
      <DialogContent>
        {props.currentName === null ? null : <RenameForm key={props.currentName} {...props} />}
      </DialogContent>
    </Dialog>
  )
}
