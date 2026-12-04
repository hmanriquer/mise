import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@workspace/ui/components/alert-dialog"
import { Spinner } from "@workspace/ui/components/spinner"
import { cn } from "@workspace/ui/lib/utils"
import { DESTRUCTIVE_OUTLINE_CLASS } from "@/features/shared"
import { EXPENSES_COPY } from "../constants/copy"

const COPY = EXPENSES_COPY.deleteDialog

interface DeleteExpenseDialogProps {
  open: boolean
  deleting: boolean
  onConfirm: () => void
  onCancel: () => void
}

// Soft delete: the expense leaves every list and total but stays in D1.
export function DeleteExpenseDialog({
  open,
  deleting,
  onConfirm,
  onCancel,
}: DeleteExpenseDialogProps) {
  return (
    <AlertDialog open={open} onOpenChange={(nextOpen) => (nextOpen ? undefined : onCancel())}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{COPY.title}</AlertDialogTitle>
          <AlertDialogDescription>{COPY.body}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className="min-h-11">{COPY.cancel}</AlertDialogCancel>
          <AlertDialogAction
            variant="outline"
            className={cn("min-h-11", DESTRUCTIVE_OUTLINE_CLASS)}
            disabled={deleting}
            onClick={onConfirm}
          >
            {deleting ? <Spinner data-icon="inline-start" /> : null}
            {COPY.confirm}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
