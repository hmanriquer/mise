import { WifiDisconnected01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@workspace/ui/components/empty"
import { SELL_COPY } from "../constants/copy"

// Only before this device's first online load: afterwards the stored snapshot answers offline.
export function CatalogMissing() {
  return (
    <Empty className="border">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <HugeiconsIcon icon={WifiDisconnected01Icon} strokeWidth={2} />
        </EmptyMedia>
        <EmptyTitle>{SELL_COPY.catalogMissing.title}</EmptyTitle>
        <EmptyDescription>{SELL_COPY.catalogMissing.description}</EmptyDescription>
      </EmptyHeader>
    </Empty>
  )
}
