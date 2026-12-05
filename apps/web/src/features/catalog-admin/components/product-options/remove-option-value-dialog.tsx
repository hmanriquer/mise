import type { CatalogOptionValue } from "@workspace/contracts"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@workspace/ui/components/alert-dialog"
import { Button } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"
import { DESTRUCTIVE_OUTLINE_CLASS } from "@/features/shared"
import { CATALOG_ADMIN_COPY } from "../../constants/copy"

const COPY = CATALOG_ADMIN_COPY.options

interface RemoveOptionValueDialogProps {
  // The value to remove; null keeps the dialog closed.
  value: CatalogOptionValue | null
  affectedVariants: number
  onCancel: () => void
  onConfirm: (value: CatalogOptionValue) => void
}

export function RemoveOptionValueDialog({
  value,
  affectedVariants,
  onCancel,
  onConfirm,
}: RemoveOptionValueDialogProps) {
  return (
    <AlertDialog open={value !== null} onOpenChange={(open) => (open ? undefined : onCancel())}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{COPY.removeTitle(value?.name ?? "")}</AlertDialogTitle>
          <AlertDialogDescription>{COPY.removeBody(affectedVariants)}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className="min-h-11">
            {CATALOG_ADMIN_COPY.editor.cancel}
          </AlertDialogCancel>
          <Button
            variant="outline"
            className={cn("min-h-11", DESTRUCTIVE_OUTLINE_CLASS)}
            onClick={() => (value === null ? undefined : onConfirm(value))}
          >
            {COPY.confirmRemove}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
