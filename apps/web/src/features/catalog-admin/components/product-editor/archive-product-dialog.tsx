import { Archive02Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@workspace/ui/components/alert-dialog"
import { Button } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"
import { DESTRUCTIVE_OUTLINE_CLASS } from "@/features/shared"
import { CATALOG_ADMIN_COPY } from "../../constants/copy"

const COPY = CATALOG_ADMIN_COPY.archive

interface ArchiveProductDialogProps {
  productName: string
  disabled: boolean
  onConfirm: () => void
}

// Archive, never delete: past orders keep their snapshot of the product.
export function ArchiveProductDialog({
  productName,
  disabled,
  onConfirm,
}: ArchiveProductDialogProps) {
  return (
    <AlertDialog>
      <AlertDialogTrigger
        render={
          <Button
            variant="ghost"
            className="text-destructive hover:text-destructive mr-auto min-h-11"
            disabled={disabled}
          />
        }
      >
        <HugeiconsIcon icon={Archive02Icon} strokeWidth={2} data-icon="inline-start" />
        {CATALOG_ADMIN_COPY.editor.archive}
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{COPY.title(productName)}</AlertDialogTitle>
          <AlertDialogDescription>{COPY.body}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className="min-h-11">{COPY.cancel}</AlertDialogCancel>
          <Button
            variant="outline"
            className={cn("min-h-11", DESTRUCTIVE_OUTLINE_CLASS)}
            onClick={onConfirm}
          >
            {COPY.confirm}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
