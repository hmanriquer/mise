import type { CatalogEditorCategory } from "@workspace/contracts"
import { Field, FieldLabel } from "@workspace/ui/components/field"
import { Input } from "@workspace/ui/components/input"
import { Switch } from "@workspace/ui/components/switch"
import { CATALOG_ADMIN_COPY } from "../../constants/copy"
import { CategorySelect } from "../category-select"
import type { ProductFormApi } from "./use-product-form"

const COPY = CATALOG_ADMIN_COPY.editor
const NAME_ID = "product-name"
const CATEGORY_ID = "product-category"
const ACTIVE_ID = "product-active"
const NO_ERRORS = 0

interface ProductDetailsFieldsProps {
  form: ProductFormApi
  categories: readonly CatalogEditorCategory[]
}

// Nombre, Categoría and the "Activo en Vender" switch.
export function ProductDetailsFields({ form, categories }: ProductDetailsFieldsProps) {
  return (
    <div className="grid items-end gap-4 sm:grid-cols-[minmax(0,1fr)_11rem_auto]">
      <form.Field name="name">
        {(field) => (
          <Field data-invalid={field.state.meta.errors.length > NO_ERRORS}>
            <FieldLabel htmlFor={NAME_ID}>{COPY.name}</FieldLabel>
            <Input
              id={NAME_ID}
              className="min-h-11"
              value={field.state.value}
              aria-invalid={field.state.meta.errors.length > NO_ERRORS}
              onChange={(event) => field.handleChange(event.target.value)}
              onBlur={field.handleBlur}
            />
          </Field>
        )}
      </form.Field>
      <form.Field name="categoryId">
        {(field) => (
          <Field>
            <FieldLabel htmlFor={CATEGORY_ID}>{COPY.category}</FieldLabel>
            <CategorySelect
              id={CATEGORY_ID}
              categories={categories}
              value={field.state.value}
              onValueChange={field.handleChange}
            />
          </Field>
        )}
      </form.Field>
      <form.Field name="isActive">
        {(field) => (
          <Field orientation="horizontal" className="min-h-11 w-auto">
            <Switch
              id={ACTIVE_ID}
              checked={field.state.value}
              onCheckedChange={field.handleChange}
            />
            <FieldLabel htmlFor={ACTIVE_ID} className="whitespace-nowrap">
              {COPY.active}
            </FieldLabel>
          </Field>
        )}
      </form.Field>
    </div>
  )
}
