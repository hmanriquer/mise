import { Alert02Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { Alert, AlertDescription } from "@workspace/ui/components/alert"
import { ConfirmDestructiveDialog } from "@/features/shared"
import { SECURITY_COPY } from "../../constants/security-copy"

const COPY = SECURITY_COPY.revokeDialog

interface RevokePasskeyDialogProps {
  // The passkey being revoked; null keeps the dialog closed.
  passkeyName: string | null
  isLastPasskey: boolean
  revoking: boolean
  onConfirm: () => void
  onCancel: () => void
}

// Revoking the last passkey leaves only the recovery password, so the dialog says so first.
export function RevokePasskeyDialog({
  passkeyName,
  isLastPasskey,
  revoking,
  onConfirm,
  onCancel,
}: RevokePasskeyDialogProps) {
  return (
    <ConfirmDestructiveDialog
      open={passkeyName !== null}
      title={COPY.title(passkeyName ?? "")}
      description={COPY.description}
      confirmLabel={COPY.confirm}
      cancelLabel={COPY.cancel}
      pending={revoking}
      onConfirm={onConfirm}
      onCancel={onCancel}
    >
      {isLastPasskey ? (
        <Alert variant="destructive">
          <HugeiconsIcon icon={Alert02Icon} strokeWidth={2} />
          <AlertDescription>{COPY.lastPasskeyWarning}</AlertDescription>
        </Alert>
      ) : null}
    </ConfirmDestructiveDialog>
  )
}
