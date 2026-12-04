import { Button } from "@workspace/ui/components/button"
import { Spinner } from "@workspace/ui/components/spinner"
import { cn } from "@workspace/ui/lib/utils"
import { DESTRUCTIVE_OUTLINE_CLASS } from "@/features/shared"
import { EXPENSES_COPY } from "../../constants/copy"

const COPY = EXPENSES_COPY.form

export interface ExpenseFormFooterProps {
  submitLabel: string
  submitting: boolean
  className?: string
  onCancel: () => void
  // Only an expense that already exists can be deleted, and only online.
  onDelete?: () => void
}

export function ExpenseFormFooter({
  submitLabel,
  submitting,
  className,
  onCancel,
  onDelete,
}: ExpenseFormFooterProps) {
  return (
    <div className={cn("flex flex-col-reverse gap-2 sm:flex-row sm:justify-end", className)}>
      {onDelete === undefined ? null : (
        <Button
          type="button"
          variant="outline"
          className={cn("min-h-11 sm:mr-auto", DESTRUCTIVE_OUTLINE_CLASS)}
          disabled={submitting}
          onClick={onDelete}
        >
          {COPY.delete}
        </Button>
      )}
      <Button type="button" variant="outline" className="min-h-11" onClick={onCancel}>
        {COPY.cancel}
      </Button>
      <Button type="submit" className="min-h-11" disabled={submitting}>
        {submitting ? <Spinner data-icon="inline-start" /> : null}
        {submitting ? COPY.saving : submitLabel}
      </Button>
    </div>
  )
}
