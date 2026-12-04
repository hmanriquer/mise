import { Alert02Icon, WifiDisconnected02Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { Alert, AlertAction, AlertTitle } from "@workspace/ui/components/alert"
import { Button } from "@workspace/ui/components/button"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@workspace/ui/components/empty"
import { CATALOG_ADMIN_COPY } from "../constants/copy"

// Catalog edits are online only: offline the page says so instead of a stale, uneditable table.
export function OnlineOnlyState() {
  return (
    <Empty className="border">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <HugeiconsIcon icon={WifiDisconnected02Icon} strokeWidth={2} />
        </EmptyMedia>
        <EmptyTitle>{CATALOG_ADMIN_COPY.offline.title}</EmptyTitle>
        <EmptyDescription>{CATALOG_ADMIN_COPY.offline.body}</EmptyDescription>
      </EmptyHeader>
    </Empty>
  )
}

export function CatalogLoadFailedAlert({ onRetry }: { onRetry: () => void }) {
  return (
    <Alert variant="destructive" className="bg-background">
      <HugeiconsIcon icon={Alert02Icon} strokeWidth={2} />
      <AlertTitle>{CATALOG_ADMIN_COPY.loadFailed.title}</AlertTitle>
      <AlertAction>
        <Button variant="outline" className="min-h-11" onClick={onRetry}>
          {CATALOG_ADMIN_COPY.loadFailed.retry}
        </Button>
      </AlertAction>
    </Alert>
  )
}
