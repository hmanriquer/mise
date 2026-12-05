import { Alert, AlertAction, AlertDescription } from "@workspace/ui/components/alert"
import { Button } from "@workspace/ui/components/button"

interface LoadFailedAlertProps {
  message: string
  retryLabel: string
  onRetry: () => void
}

// A settings card whose data did not load (offline, or the API failed), with a retry.
export function LoadFailedAlert({ message, retryLabel, onRetry }: LoadFailedAlertProps) {
  return (
    <Alert>
      <AlertDescription>{message}</AlertDescription>
      <AlertAction>
        <Button variant="outline" className="min-h-11" onClick={onRetry}>
          {retryLabel}
        </Button>
      </AlertAction>
    </Alert>
  )
}
