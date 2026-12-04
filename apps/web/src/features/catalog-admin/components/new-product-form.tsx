import { useForm } from "@tanstack/react-form"
import type { CatalogEditorCategory } from "@workspace/contracts"
import { Button } from "@workspace/ui/components/button"
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@workspace/ui/components/field"
import { Input } from "@workspace/ui/components/input"
import { SheetFooter } from "@workspace/ui/components/sheet"
import { Spinner } from "@workspace/ui/components/spinner"
import { CATALOG_ADMIN_COPY } from "../constants/copy"
import { type NewProductFormValues, newProductFormSchema } from "../types/product-form"
import { CategorySelect } from "./category-select"
import { MoneyInput } from "./money-input"

const COPY = CATALOG_ADMIN_COPY.newProductForm
const NO_ERRORS = 0
const IDS = {
  name: "new-product-name",
  category: "new-product-category",
  counter: "new-product-counter",
  didiFood: "new-product-didi",
} as const

interface NewProductFormProps {
  categories: readonly CatalogEditorCategory[]
  creating: boolean
  onCreate: (values: NewProductFormValues) => void
  onCancel: () => void
}

// A new product starts with one variant and its prices; options come later in its editor.
export function NewProductForm({ categories, creating, onCreate, onCancel }: NewProductFormProps) {
  const form = useForm({
    defaultValues: {
      name: "",
      categoryId: categories[0]?.id ?? "",
      counter: "",
      didiFood: "",
    } satisfies NewProductFormValues,
    validators: { onSubmit: newProductFormSchema },
    onSubmit: ({ value }) => onCreate(value),
  })

  return (
    <form
      noValidate
      className="flex min-h-0 flex-1 flex-col"
      onSubmit={(event) => {
        event.preventDefault()
        form.handleSubmit()
      }}
    >
      <FieldGroup className="flex-1 overflow-y-auto px-6">
        <form.Field name="name">
          {(field) => (
            <Field data-invalid={field.state.meta.errors.length > NO_ERRORS}>
              <FieldLabel htmlFor={IDS.name}>{CATALOG_ADMIN_COPY.editor.name}</FieldLabel>
              <Input
                id={IDS.name}
                className="min-h-11"
                value={field.state.value}
                aria-invalid={field.state.meta.errors.length > NO_ERRORS}
                onChange={(event) => field.handleChange(event.target.value)}
              />
            </Field>
          )}
        </form.Field>
        <form.Field name="categoryId">
          {(field) => (
            <Field>
              <FieldLabel htmlFor={IDS.category}>{CATALOG_ADMIN_COPY.editor.category}</FieldLabel>
              <CategorySelect
                id={IDS.category}
                categories={categories}
                value={field.state.value}
                onValueChange={field.handleChange}
              />
            </Field>
          )}
        </form.Field>
        <form.Field name="counter">
          {(field) => (
            <Field data-invalid={field.state.meta.errors.length > NO_ERRORS}>
              <FieldLabel htmlFor={IDS.counter}>{COPY.counter}</FieldLabel>
              <MoneyInput
                id={IDS.counter}
                value={field.state.value}
                invalid={field.state.meta.errors.length > NO_ERRORS}
                onChange={field.handleChange}
              />
            </Field>
          )}
        </form.Field>
        <form.Field name="didiFood">
          {(field) => (
            <Field data-invalid={field.state.meta.errors.length > NO_ERRORS}>
              <FieldLabel htmlFor={IDS.didiFood}>{COPY.didi}</FieldLabel>
              <MoneyInput
                id={IDS.didiFood}
                value={field.state.value}
                invalid={field.state.meta.errors.length > NO_ERRORS}
                onChange={field.handleChange}
              />
              <FieldDescription>{COPY.didiHint}</FieldDescription>
            </Field>
          )}
        </form.Field>
      </FieldGroup>
      <SheetFooter className="flex-row justify-end border-t">
        <Button variant="outline" className="min-h-11" onClick={onCancel}>
          {CATALOG_ADMIN_COPY.editor.cancel}
        </Button>
        <Button type="submit" className="min-h-11" disabled={creating}>
          {creating ? <Spinner aria-hidden data-icon="inline-start" /> : null}
          {COPY.create}
        </Button>
      </SheetFooter>
    </form>
  )
}
