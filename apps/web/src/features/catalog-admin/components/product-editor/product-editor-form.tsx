import { useStore } from "@tanstack/react-form"
import type { CatalogEditorCategory, CatalogEditorProduct } from "@workspace/contracts"
import { Button } from "@workspace/ui/components/button"
import { FieldError } from "@workspace/ui/components/field"
import {
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@workspace/ui/components/sheet"
import { Spinner } from "@workspace/ui/components/spinner"
import type { ReactNode } from "react"
import { CATALOG_ADMIN_COPY } from "../../constants/copy"
import { buildPriceGrid } from "../../helpers/price-grid"
import { countPlaceholderPrices } from "../../helpers/product-summary"
import { PRICE_GRID_KIND } from "../../types/price-grid"
import type { ProductFormValues } from "../../types/product-form"
import { ConflictAlert } from "./conflict-alert"
import { PriceTabs } from "./price-tabs"
import { ProductDetailsFields } from "./product-details-fields"
import { SimplePriceFields } from "./simple-price-fields"
import { useProductForm } from "./use-product-form"

const COPY = CATALOG_ADMIN_COPY.editor
const FORM_ID = "product-editor-form"
const NONE = 0

interface ProductEditorFormProps {
  product: CatalogEditorProduct
  categories: readonly CatalogEditorCategory[]
  // The last save got a 409: the sheet now shows the latest version.
  conflict: boolean
  saving: boolean
  // Sections that save on their own: the option accordion and the archive button.
  options: ReactNode
  archive: ReactNode
  onSave: (values: ProductFormValues) => void
  onCancel: () => void
}

// The sheet's content for one product: details, the price/cost grid and one "Guardar cambios".
export function ProductEditorForm({
  product,
  categories,
  conflict,
  saving,
  options,
  archive,
  onSave,
  onCancel,
}: ProductEditorFormProps) {
  const form = useProductForm(product, onSave)
  const showInvalid = useStore(
    form.store,
    (state) => state.submissionAttempts > NONE && !state.isValid,
  )
  const grid = buildPriceGrid(product)
  const categoryName = categories.find((category) => category.id === product.categoryId)?.name

  return (
    <>
      <SheetHeader className="pr-14">
        <SheetTitle className="font-heading text-xl">{product.name}</SheetTitle>
        <SheetDescription>
          {COPY.meta(categoryName ?? "", product.variants.length, product.version)}
        </SheetDescription>
      </SheetHeader>
      <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-6 pb-2">
        {conflict ? <ConflictAlert version={product.version} /> : null}
        <form
          id={FORM_ID}
          noValidate
          className="flex flex-col gap-5"
          onSubmit={(event) => {
            event.preventDefault()
            form.handleSubmit()
          }}
        >
          <ProductDetailsFields form={form} categories={categories} />
          <section className="flex flex-col gap-3">
            <h3 className="font-heading text-sm font-medium">{COPY.prices}</h3>
            {grid.kind === PRICE_GRID_KIND.single ? (
              <SimplePriceFields
                form={form}
                variantId={grid.variantId}
                hasPlaceholderDidiPrice={countPlaceholderPrices([product]) > NONE}
              />
            ) : (
              <PriceTabs
                form={form}
                grid={grid}
                placeholderCount={countPlaceholderPrices([product])}
              />
            )}
          </section>
          {showInvalid ? <FieldError>{COPY.invalidForm}</FieldError> : null}
        </form>
        {options}
      </div>
      <SheetFooter className="flex-row items-center border-t">
        {archive}
        <Button variant="outline" className="min-h-11" onClick={onCancel}>
          {COPY.cancel}
        </Button>
        <Button type="submit" form={FORM_ID} className="min-h-11" disabled={saving}>
          {saving ? <Spinner aria-hidden data-icon="inline-start" /> : null}
          {COPY.save}
        </Button>
      </SheetFooter>
    </>
  )
}
