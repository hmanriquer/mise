import { useForm } from "@tanstack/react-form"
import { type CatalogEditorCategory, SHORT_TEXT_MAX_LENGTH } from "@workspace/contracts"
import { Button } from "@workspace/ui/components/button"
import { DialogFooter } from "@workspace/ui/components/dialog"
import { Field, FieldError, FieldGroup, FieldLabel } from "@workspace/ui/components/field"
import { Input } from "@workspace/ui/components/input"
import { Spinner } from "@workspace/ui/components/spinner"
import { useMemo } from "react"
import { CATALOG_ADMIN_COPY } from "../constants/copy"
import {
  type NewCategoryFormValues,
  toNewCategoryFormSchema,
} from "../helpers/new-category-request"

const COPY = CATALOG_ADMIN_COPY.newCategoryForm
const NO_ERRORS = 0
const NAME_ID = "new-category-name"

interface NewCategoryFormProps {
  categories: readonly Pick<CatalogEditorCategory, "name" | "sortOrder">[]
  creating: boolean
  onCreate: (values: NewCategoryFormValues) => void
  onCancel: () => void
}

export function NewCategoryForm({
  categories,
  creating,
  onCreate,
  onCancel,
}: NewCategoryFormProps) {
  const schema = useMemo(() => toNewCategoryFormSchema(categories), [categories])
  const form = useForm({
    defaultValues: { name: "" } satisfies NewCategoryFormValues,
    validators: { onSubmit: schema },
    onSubmit: ({ value }) => onCreate(value),
  })

  return (
    <form
      noValidate
      className="flex flex-col gap-6"
      onSubmit={(event) => {
        event.preventDefault()
        form.handleSubmit()
      }}
    >
      <FieldGroup>
        <form.Field name="name">
          {(field) => {
            const invalid = field.state.meta.errors.length > NO_ERRORS
            return (
              <Field data-invalid={invalid}>
                <FieldLabel htmlFor={NAME_ID}>{COPY.name}</FieldLabel>
                <Input
                  id={NAME_ID}
                  className="min-h-11"
                  maxLength={SHORT_TEXT_MAX_LENGTH}
                  value={field.state.value}
                  aria-invalid={invalid}
                  onChange={(event) => field.handleChange(event.target.value)}
                />
                <FieldError errors={[...field.state.meta.errors]} />
              </Field>
            )
          }}
        </form.Field>
      </FieldGroup>
      <DialogFooter>
        <Button variant="outline" className="min-h-11" onClick={onCancel}>
          {CATALOG_ADMIN_COPY.editor.cancel}
        </Button>
        <Button type="submit" className="min-h-11" disabled={creating}>
          {creating ? <Spinner aria-hidden data-icon="inline-start" /> : null}
          {COPY.create}
        </Button>
      </DialogFooter>
    </form>
  )
}
