import { Skeleton } from "@workspace/ui/components/skeleton"
import { useState } from "react"
import { SYNC_PHASE, useSyncStatus } from "@/features/shared"
import { CatalogHeader } from "../components/catalog-header"
import { CatalogLoadFailedAlert, OnlineOnlyState } from "../components/catalog-unavailable"
import { useCatalogEditor } from "../queries/catalog-admin-queries"
import { CatalogProductsSection } from "./catalog-products-section"
import { CostSuggestionsSection } from "./cost-suggestions-section"
import { NewCategorySection } from "./new-category-section"
import { NewProductSection } from "./new-product-section"
import { ProductEditorSection } from "./product-editor-section"

const OVERLAY = {
  none: "none",
  suggestions: "suggestions",
  newProduct: "new_product",
  newCategory: "new_category",
} as const

type Overlay = (typeof OVERLAY)[keyof typeof OVERLAY]

// /catalogo: online only. Offline it explains why instead of showing a stale table.
export function CatalogSection() {
  const offline = useSyncStatus().phase === SYNC_PHASE.offline
  const editor = useCatalogEditor(!offline)
  const [editingProductId, setEditingProductId] = useState<string | null>(null)
  const [overlay, setOverlay] = useState<Overlay>(OVERLAY.none)
  const data = offline ? undefined : editor.data
  const editingProduct = data?.products.find((product) => product.id === editingProductId) ?? null

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 p-6">
      <CatalogHeader
        actionsDisabled={data === undefined}
        onSuggestCosts={() => setOverlay(OVERLAY.suggestions)}
        onNewCategory={() => setOverlay(OVERLAY.newCategory)}
        onNewProduct={() => setOverlay(OVERLAY.newProduct)}
      />
      {offline ? <OnlineOnlyState /> : null}
      {!offline && editor.isError ? (
        <CatalogLoadFailedAlert onRetry={() => editor.refetch()} />
      ) : null}
      {!offline && editor.isPending ? <Skeleton className="h-96 w-full rounded-4xl" /> : null}
      {data === undefined ? null : (
        <>
          <CatalogProductsSection editor={data} onEdit={setEditingProductId} />
          <ProductEditorSection
            product={editingProduct}
            categories={data.categories}
            onClose={() => setEditingProductId(null)}
          />
          <NewProductSection
            open={overlay === OVERLAY.newProduct}
            editor={data}
            onClose={() => setOverlay(OVERLAY.none)}
          />
          <NewCategorySection
            open={overlay === OVERLAY.newCategory}
            categories={data.categories}
            onClose={() => setOverlay(OVERLAY.none)}
          />
        </>
      )}
      <CostSuggestionsSection
        open={!offline && overlay === OVERLAY.suggestions}
        onClose={() => setOverlay(OVERLAY.none)}
      />
    </div>
  )
}
