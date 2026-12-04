import { Alert02Icon, WifiDisconnected02Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { Alert, AlertDescription, AlertTitle } from "@workspace/ui/components/alert"
import { Button } from "@workspace/ui/components/button"
import { DASHBOARD_COPY } from "../constants/copy"

interface SummaryUnavailableAlertProps {
  offline: boolean
  onRetry: () => void
}

// Offline there is nothing to retry until the connection returns; TanStack Query resumes then.
export function SummaryUnavailableAlert({ offline, onRetry }: SummaryUnavailableAlertProps) {
  if (offline) {
    return (
      <Alert>
        <HugeiconsIcon icon={WifiDisconnected02Icon} strokeWidth={2} />
        <AlertTitle>{DASHBOARD_COPY.offline.emptyTitle}</AlertTitle>
        <AlertDescription>{DASHBOARD_COPY.offline.emptyDescription}</AlertDescription>
      </Alert>
    )
  }
  return (
    <Alert variant="destructive">
      <HugeiconsIcon icon={Alert02Icon} strokeWidth={2} />
      <AlertTitle>{DASHBOARD_COPY.error.title}</AlertTitle>
      <AlertDescription>
        <p>{DASHBOARD_COPY.error.description}</p>
        <Button variant="outline" className="mt-2 min-h-11" onClick={onRetry}>
          {DASHBOARD_COPY.error.retry}
        </Button>
      </AlertDescription>
    </Alert>
  )
}
