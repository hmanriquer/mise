import { Alert02Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { Alert, AlertDescription, AlertTitle } from "@workspace/ui/components/alert"
import { HOME_COPY } from "../constants/copy"

export function OfflineAlert({ description }: { description: string }) {
  return (
    <Alert>
      <HugeiconsIcon icon={Alert02Icon} strokeWidth={2} />
      <AlertTitle>{HOME_COPY.offline.title}</AlertTitle>
      <AlertDescription>{description}</AlertDescription>
    </Alert>
  )
}
