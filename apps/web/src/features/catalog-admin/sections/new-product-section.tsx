import type { CatalogEditorResponse } from "@workspace/contracts"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@workspace/ui/components/sheet"
import { toast } from "sonner"
import { NewProductForm } from "../components/new-product-form"
import { CATALOG_ADMIN_COPY } from "../constants/copy"
import { toCreateProductRequest } from "../helpers/new-product-request"
import { useCreateProduct } from "../queries/catalog-admin-mutations"
import { EDIT_OUTCOME } from "../types/edit-result"

const COPY = CATALOG_ADMIN_COPY.newProductForm

interface NewProductSectionProps {
  open: boolean
  editor: CatalogEditorResponse
  onClose: () => void
}

export function NewProductSection({ open, editor, onClose }: NewProductSectionProps) {
  const create = useCreateProduct()

  return (
    <Sheet open={open} onOpenChange={(next) => (next ? undefined : onClose())}>
      <SheetContent className="w-full data-[side=right]:sm:max-w-lg">
        <SheetHeader className="pr-14">
          <SheetTitle className="font-heading text-xl">{COPY.title}</SheetTitle>
          <SheetDescription>{COPY.description}</SheetDescription>
        </SheetHeader>
        {open ? (
          <NewProductForm
            categories={editor.categories}
            creating={create.isPending}
            onCancel={onClose}
            onCreate={(values) =>
              create.mutate(toCreateProductRequest(editor, values), {
                onSuccess: (outcome) => {
                  if (outcome === EDIT_OUTCOME.saved) {
                    toast.success(COPY.created(values.name.trim()))
                    onClose()
                  }
                },
                onError: () => toast.error(CATALOG_ADMIN_COPY.saveFailed),
              })
            }
          />
        ) : null}
      </SheetContent>
    </Sheet>
  )
}
