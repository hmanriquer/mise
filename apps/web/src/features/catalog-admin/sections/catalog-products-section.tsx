import type { CatalogEditorResponse } from "@workspace/contracts"
import { useState } from "react"
import { toast } from "sonner"
import { CategoryFilterTabs } from "../components/category-filter-tabs"
import { PlaceholderPricesAlert } from "../components/placeholder-prices-alert"
import { ProductTable } from "../components/product-table/product-table"
import { ALL_CATEGORIES_TAB } from "../constants/catalog-admin-settings"
import { CATALOG_ADMIN_COPY } from "../constants/copy"
import { countPlaceholderPrices, summarizeCatalog } from "../helpers/product-summary"
import { useSetProductActive } from "../queries/catalog-admin-mutations"
import { EDIT_OUTCOME } from "../types/edit-result"

const NONE = 0

interface CatalogProductsSectionProps {
  editor: CatalogEditorResponse
  onEdit: (productId: string) => void
}

// The DiDi alert, the category tabs and the product table with its Activo switches.
export function CatalogProductsSection({ editor, onEdit }: CatalogProductsSectionProps) {
  const [categoryTab, setCategoryTab] = useState<string>(ALL_CATEGORIES_TAB)
  const setActive = useSetProductActive()
  const placeholderCount = countPlaceholderPrices(editor.products)

  function handleActiveChange(productId: string, isActive: boolean) {
    const product = editor.products.find((candidate) => candidate.id === productId)
    if (!product) {
      return
    }
    setActive.mutate(
      { product, isActive },
      {
        onSuccess: (outcome) => {
          if (outcome === EDIT_OUTCOME.conflict) {
            toast.error(CATALOG_ADMIN_COPY.conflictToast)
          }
        },
        onError: () => toast.error(CATALOG_ADMIN_COPY.saveFailed),
      },
    )
  }

  return (
    <>
      {placeholderCount > NONE ? <PlaceholderPricesAlert count={placeholderCount} /> : null}
      <CategoryFilterTabs
        categories={editor.categories}
        value={categoryTab}
        onValueChange={setCategoryTab}
      />
      <ProductTable
        products={summarizeCatalog(editor, categoryTab)}
        pendingProductId={setActive.isPending ? (setActive.variables?.product.id ?? null) : null}
        onActiveChange={handleActiveChange}
        onEdit={onEdit}
      />
    </>
  )
}
