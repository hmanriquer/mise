import { Alert02Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { Alert, AlertDescription, AlertTitle } from "@workspace/ui/components/alert"
import { EXPENSES_COPY } from "../../constants/copy"

const COPY = EXPENSES_COPY.form

// Nothing was written; the owner can save again.
export function ExpenseFormFailure({ message }: { message: string }) {
  return (
    <Alert variant="destructive">
      <HugeiconsIcon icon={Alert02Icon} strokeWidth={2} />
      <AlertDescription>{message}</AlertDescription>
    </Alert>
  )
}

// After a 409 the editor shows the reloaded expense; the owner's changes were not saved.
export function ExpenseConflictNotice() {
  return (
    <Alert variant="destructive">
      <HugeiconsIcon icon={Alert02Icon} strokeWidth={2} />
      <AlertTitle>{COPY.conflictTitle}</AlertTitle>
      <AlertDescription>{COPY.conflictBody}</AlertDescription>
    </Alert>
  )
}
