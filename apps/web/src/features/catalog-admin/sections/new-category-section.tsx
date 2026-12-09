import type { CatalogEditorCategory } from "@workspace/contracts"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog"
import { toast } from "sonner"
import { NewCategoryForm } from "../components/new-category-form"
import { CATALOG_ADMIN_COPY } from "../constants/copy"
import { toCreateCategoryRequest } from "../helpers/new-category-request"
import { useCreateCategory } from "../queries/catalog-admin-mutations"
import { EDIT_OUTCOME } from "../types/edit-result"

const COPY = CATALOG_ADMIN_COPY.newCategoryForm

interface NewCategorySectionProps {
  open: boolean
  categories: readonly CatalogEditorCategory[]
  onClose: () => void
}

export function NewCategorySection({ open, categories, onClose }: NewCategorySectionProps) {
  const create = useCreateCategory()

  return (
    <Dialog open={open} onOpenChange={(next) => (next ? undefined : onClose())}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="font-heading text-xl">{COPY.title}</DialogTitle>
          <DialogDescription>{COPY.description}</DialogDescription>
        </DialogHeader>
        {open ? (
          <NewCategoryForm
            categories={categories}
            creating={create.isPending}
            onCancel={onClose}
            onCreate={(values) => {
              const request = toCreateCategoryRequest(categories, values)
              create.mutate(request, {
                onSuccess: (outcome) => {
                  if (outcome === EDIT_OUTCOME.saved) {
                    toast.success(COPY.created(request.name))
                    onClose()
                  }
                },
                onError: () => toast.error(CATALOG_ADMIN_COPY.saveFailed),
              })
            }}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  )
}
