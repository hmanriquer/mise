import { Alert02Icon, WifiDisconnected02Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { Alert, AlertDescription, AlertTitle } from "@workspace/ui/components/alert"
import { Button } from "@workspace/ui/components/button"
import { EXPENSES_COPY } from "../constants/copy"

// Offline the list cannot load or change, but "Registrar gasto" still works.
export function ExpensesOfflineAlert() {
  return (
    <Alert>
      <HugeiconsIcon icon={WifiDisconnected02Icon} strokeWidth={2} />
      <AlertTitle>{EXPENSES_COPY.offline.title}</AlertTitle>
      <AlertDescription>{EXPENSES_COPY.offline.description}</AlertDescription>
    </Alert>
  )
}

export function ExpenseListErrorAlert({ onRetry }: { onRetry: () => void }) {
  const copy = EXPENSES_COPY.listError
  return (
    <Alert variant="destructive">
      <HugeiconsIcon icon={Alert02Icon} strokeWidth={2} />
      <AlertTitle>{copy.title}</AlertTitle>
      <AlertDescription>
        <p>{copy.description}</p>
        <Button variant="outline" className="mt-2 min-h-11" onClick={onRetry}>
          {copy.retry}
        </Button>
      </AlertDescription>
    </Alert>
  )
}
