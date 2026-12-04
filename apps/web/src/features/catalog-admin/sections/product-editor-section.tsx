import type { CatalogEditorCategory, CatalogEditorProduct } from "@workspace/contracts"
import { Sheet, SheetContent } from "@workspace/ui/components/sheet"
import { useState } from "react"
import { toast } from "sonner"
import { ArchiveProductDialog } from "../components/product-editor/archive-product-dialog"
import { ProductEditorForm } from "../components/product-editor/product-editor-form"
import { ProductOptions } from "../components/product-options/product-options"
import { CATALOG_ADMIN_COPY } from "../constants/copy"
import { productRevision } from "../helpers/product-form-values"
import {
  useAddOptionValue,
  useArchiveProduct,
  useRemoveOptionValue,
  useSaveProduct,
} from "../queries/catalog-admin-mutations"
import { EDIT_OUTCOME, type EditOutcome } from "../types/edit-result"
import type { ProductFormValues } from "../types/product-form"

const NONE = 0
const REVISION_SEPARATOR = ":"

interface ProductEditorSectionProps {
  // The product being edited; null keeps the sheet closed.
  product: CatalogEditorProduct | null
  categories: readonly CatalogEditorCategory[]
  onClose: () => void
}

// The product sheet. A 409 keeps it open on the reloaded version, with the conflict alert.
export function ProductEditorSection({ product, categories, onClose }: ProductEditorSectionProps) {
  const [conflict, setConflict] = useState(false)
  // Bumped on each 409 so the form always restarts from the reloaded product.
  const [conflictCount, setConflictCount] = useState(NONE)
  const save = useSaveProduct()
  const archive = useArchiveProduct()
  const addValue = useAddOptionValue()
  const removeValue = useRemoveOptionValue()
  const busy = save.isPending || archive.isPending || addValue.isPending || removeValue.isPending

  function close() {
    setConflict(false)
    onClose()
  }

  // Shared answer handling: a conflict shows the alert, a failure a toast.
  function settle(onSaved: () => void) {
    return {
      onSuccess: (outcome: EditOutcome) => {
        setConflict(outcome === EDIT_OUTCOME.conflict)
        if (outcome === EDIT_OUTCOME.conflict) {
          setConflictCount((count) => count + 1)
        }
        if (outcome === EDIT_OUTCOME.saved) {
          onSaved()
        }
      },
      onError: () => toast.error(CATALOG_ADMIN_COPY.saveFailed),
    }
  }

  function handleSave(current: CatalogEditorProduct, values: ProductFormValues) {
    save.mutate(
      { product: current, values },
      settle(() => {
        toast.success(CATALOG_ADMIN_COPY.editor.saved)
        close()
      }),
    )
  }

  return (
    <Sheet open={product !== null} onOpenChange={(open) => (open ? undefined : close())}>
      <SheetContent className="w-full data-[side=right]:sm:max-w-3xl">
        {product === null ? null : (
          <ProductEditorForm
            key={`${productRevision(product)}${REVISION_SEPARATOR}${conflictCount}`}
            product={product}
            categories={categories}
            conflict={conflict}
            saving={save.isPending}
            onSave={(values) => handleSave(product, values)}
            onCancel={close}
            archive={
              <ArchiveProductDialog
                productName={product.name}
                disabled={busy}
                onConfirm={() =>
                  archive.mutate(
                    product,
                    settle(() => {
                      toast.success(CATALOG_ADMIN_COPY.archive.done(product.name))
                      close()
                    }),
                  )
                }
              />
            }
            options={
              product.optionGroups.length === NONE ? null : (
                <ProductOptions
                  groups={product.optionGroups}
                  busy={busy}
                  countVariantsWith={(valueId) =>
                    product.variants.filter((variant) => variant.optionValueIds.includes(valueId))
                      .length
                  }
                  onAddValue={(group, values) =>
                    addValue.mutate(
                      { product, group, values },
                      settle(() => toast.success(CATALOG_ADMIN_COPY.options.added)),
                    )
                  }
                  onRemoveValue={(value) =>
                    removeValue.mutate(
                      { product, valueId: value.id },
                      settle(() => toast.success(CATALOG_ADMIN_COPY.options.removed)),
                    )
                  }
                />
              )
            }
          />
        )}
      </SheetContent>
    </Sheet>
  )
}
