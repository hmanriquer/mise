import { WifiDisconnected02Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { Alert, AlertDescription, AlertTitle } from "@workspace/ui/components/alert"
import { DASHBOARD_COPY } from "../constants/copy"

export function OfflineDataAlert({ savedAt }: { savedAt: string }) {
  return (
    <Alert>
      <HugeiconsIcon icon={WifiDisconnected02Icon} strokeWidth={2} />
      <AlertTitle>{DASHBOARD_COPY.offline.title(savedAt)}</AlertTitle>
      <AlertDescription>{DASHBOARD_COPY.offline.description}</AlertDescription>
    </Alert>
  )
}
