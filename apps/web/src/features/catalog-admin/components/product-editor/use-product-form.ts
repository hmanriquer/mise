import { useForm } from "@tanstack/react-form"
import type { CatalogEditorProduct } from "@workspace/contracts"
import { toProductFormValues } from "../../helpers/product-form-values"
import { type ProductFormValues, productFormSchema } from "../../types/product-form"

// The editor's form, zod-validated on save. It starts from what the server holds now; the
// sheet remounts it whenever the product's versions change (after a save or a 409).
export function useProductForm(
  product: CatalogEditorProduct,
  onSave: (values: ProductFormValues) => void,
) {
  return useForm({
    defaultValues: toProductFormValues(product),
    validators: { onSubmit: productFormSchema },
    onSubmit: ({ value }) => onSave(value),
  })
}

export type ProductFormApi = ReturnType<typeof useProductForm>
