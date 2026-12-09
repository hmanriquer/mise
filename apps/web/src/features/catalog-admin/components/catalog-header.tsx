import { Calculator01Icon, FolderAddIcon, PlusSignIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { Button } from "@workspace/ui/components/button"
import { CATALOG_ADMIN_COPY } from "../constants/copy"

interface CatalogHeaderProps {
  // Offline, or before the catalog loads, nothing can be edited.
  actionsDisabled: boolean
  onSuggestCosts: () => void
  onNewCategory: () => void
  onNewProduct: () => void
}

export function CatalogHeader({
  actionsDisabled,
  onSuggestCosts,
  onNewCategory,
  onNewProduct,
}: CatalogHeaderProps) {
  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-2xl font-semibold">{CATALOG_ADMIN_COPY.title}</h1>
        <p className="text-muted-foreground text-sm">{CATALOG_ADMIN_COPY.subtitle}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant="outline"
          className="min-h-11"
          disabled={actionsDisabled}
          onClick={onSuggestCosts}
        >
          <HugeiconsIcon icon={Calculator01Icon} strokeWidth={2} data-icon="inline-start" />
          {CATALOG_ADMIN_COPY.suggestCosts}
        </Button>
        <Button
          variant="outline"
          className="min-h-11"
          disabled={actionsDisabled}
          onClick={onNewCategory}
        >
          <HugeiconsIcon icon={FolderAddIcon} strokeWidth={2} data-icon="inline-start" />
          {CATALOG_ADMIN_COPY.newCategory}
        </Button>
        <Button className="min-h-11" disabled={actionsDisabled} onClick={onNewProduct}>
          <HugeiconsIcon icon={PlusSignIcon} strokeWidth={2} data-icon="inline-start" />
          {CATALOG_ADMIN_COPY.newProduct}
        </Button>
      </div>
    </div>
  )
}
