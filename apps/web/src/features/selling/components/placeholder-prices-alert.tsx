import { InformationCircleIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { Alert, AlertDescription, AlertTitle } from "@workspace/ui/components/alert"
import { SELL_COPY } from "../constants/copy"

// One notice for the whole list, never a badge on each price (Hamed, 2026-11-20).
export function PlaceholderPricesAlert() {
  return (
    <Alert>
      <HugeiconsIcon icon={InformationCircleIcon} strokeWidth={2} />
      <AlertTitle>{SELL_COPY.placeholderPrices.title}</AlertTitle>
      <AlertDescription>{SELL_COPY.placeholderPrices.description}</AlertDescription>
    </Alert>
  )
}
