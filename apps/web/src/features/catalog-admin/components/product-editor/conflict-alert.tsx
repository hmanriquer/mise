import { Alert02Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { Alert, AlertDescription, AlertTitle } from "@workspace/ui/components/alert"
import { CATALOG_ADMIN_COPY } from "../../constants/copy"

const COPY = CATALOG_ADMIN_COPY.editor

// After a 409 the sheet already shows the latest version; this says why the edits are gone.
export function ConflictAlert({ version }: { version: number }) {
  return (
    <Alert variant="destructive" className="bg-background">
      <HugeiconsIcon icon={Alert02Icon} strokeWidth={2} />
      <AlertTitle>{COPY.conflictTitle}</AlertTitle>
      <AlertDescription>{COPY.conflictBody(version)}</AlertDescription>
    </Alert>
  )
}
