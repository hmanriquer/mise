import { InformationCircleIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { Alert, AlertDescription, AlertTitle } from "@workspace/ui/components/alert"
import { CATALOG_ADMIN_COPY } from "../constants/copy"

const COPY = CATALOG_ADMIN_COPY.placeholderAlert

// The same notice Vender shows, with how many DiDi Food prices are still examples.
export function PlaceholderPricesAlert({ count }: { count: number }) {
  return (
    <Alert>
      <HugeiconsIcon icon={InformationCircleIcon} strokeWidth={2} />
      <AlertTitle>{COPY.title}</AlertTitle>
      <AlertDescription>{COPY.body(count)}</AlertDescription>
    </Alert>
  )
}
