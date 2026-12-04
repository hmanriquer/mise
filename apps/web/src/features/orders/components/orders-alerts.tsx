import { Alert02Icon, CloudOffIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { Alert, AlertAction, AlertDescription, AlertTitle } from "@workspace/ui/components/alert"
import { Button } from "@workspace/ui/components/button"
import { ORDERS_COPY } from "../constants/copy"

export function OrdersOfflineAlert() {
  return (
    <Alert>
      <HugeiconsIcon icon={CloudOffIcon} strokeWidth={2} />
      <AlertTitle>{ORDERS_COPY.offline.title}</AlertTitle>
      <AlertDescription>{ORDERS_COPY.offline.body}</AlertDescription>
    </Alert>
  )
}

export function OrdersFailedAlert({ onRetry }: { onRetry: () => void }) {
  return (
    <Alert variant="destructive" className="bg-background">
      <HugeiconsIcon icon={Alert02Icon} strokeWidth={2} />
      <AlertTitle>{ORDERS_COPY.failure.list}</AlertTitle>
      <AlertDescription>{ORDERS_COPY.offline.title}</AlertDescription>
      <AlertAction>
        <Button variant="outline" className="min-h-11" onClick={onRetry}>
          {ORDERS_COPY.failure.retry}
        </Button>
      </AlertAction>
    </Alert>
  )
}
