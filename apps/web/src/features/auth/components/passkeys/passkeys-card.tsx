import { FingerPrintIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { Button } from "@workspace/ui/components/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { Spinner } from "@workspace/ui/components/spinner"
import type { ReactNode } from "react"
import { LoadFailedAlert } from "@/features/shared"
import { SECURITY_COPY } from "../../constants/security-copy"
import type { PasskeySummary } from "../../types/passkey-summary"

const COPY = SECURITY_COPY.passkeys

interface PasskeysCardProps {
  passkeys: readonly PasskeySummary[] | undefined
  loadFailed: boolean
  adding: boolean
  onAdd: () => void
  onRetry: () => void
  // The table, once the list is loaded and not empty.
  children: ReactNode
}

function PasskeysContent({ passkeys, loadFailed, onRetry, children }: PasskeysCardProps) {
  if (loadFailed) {
    return <LoadFailedAlert message={COPY.loadFailed} retryLabel={COPY.retry} onRetry={onRetry} />
  }
  if (passkeys === undefined) {
    return <Skeleton className="h-28 rounded-2xl" />
  }
  if (passkeys.length === 0) {
    return <p className="text-sm text-muted-foreground">{COPY.empty}</p>
  }
  return children
}

export function PasskeysCard(props: PasskeysCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{COPY.title}</CardTitle>
        <CardDescription>{COPY.description}</CardDescription>
        <CardAction>
          <Button className="min-h-11" disabled={props.adding} onClick={props.onAdd}>
            {props.adding ? (
              <Spinner aria-label={COPY.adding} data-icon="inline-start" />
            ) : (
              <HugeiconsIcon icon={FingerPrintIcon} strokeWidth={2} data-icon="inline-start" />
            )}
            {COPY.add}
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        <PasskeysContent {...props} />
      </CardContent>
    </Card>
  )
}
