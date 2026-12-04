import { InformationCircleIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { Alert, AlertDescription, AlertTitle } from "@workspace/ui/components/alert"
import { CATALOG_ADMIN_COPY } from "../../constants/copy"

const COPY = CATALOG_ADMIN_COPY.editor

// Saving after seeing the DiDi Food prices confirms every example one.
export function DidiPlaceholderAlert({ count }: { count: number }) {
  return (
    <Alert>
      <HugeiconsIcon icon={InformationCircleIcon} strokeWidth={2} />
      <AlertTitle>{COPY.didiPlaceholderTitle}</AlertTitle>
      <AlertDescription>{COPY.didiPlaceholderBody(count)}</AlertDescription>
    </Alert>
  )
}
