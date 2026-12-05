import { Alert02Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { Alert, AlertDescription } from "@workspace/ui/components/alert"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog"
import { FieldSeparator } from "@workspace/ui/components/field"
import { SYNC_FEATURE_COPY } from "../../constants/copy"
import { ClaimDeviceList } from "./claim-device-list"
import { DeviceLabelForm } from "./device-label-form"
import type { ClaimableDevice } from "./types"

const COPY = SYNC_FEATURE_COPY.deviceRegistration
const NONE = 0

interface DeviceRegistrationDialogProps {
  open: boolean
  // Active devices this browser can take back; empty hides the choice.
  devices: readonly ClaimableDevice[]
  registering: boolean
  claimingId: string | null
  failure: string | null
  onRegister: (label: string) => void
  onClaim: (deviceId: string) => void
}

// Not dismissible: a device needs its code before it can record a sale.
export function DeviceRegistrationDialog({
  open,
  devices,
  registering,
  claimingId,
  failure,
  onRegister,
  onClaim,
}: DeviceRegistrationDialogProps) {
  const busy = registering || claimingId !== null

  return (
    <Dialog open={open}>
      <DialogContent showCloseButton={false} className="max-h-[90dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{COPY.title}</DialogTitle>
          <DialogDescription>{COPY.description}</DialogDescription>
        </DialogHeader>
        {failure === null ? null : (
          <Alert variant="destructive">
            <HugeiconsIcon icon={Alert02Icon} strokeWidth={2} />
            <AlertDescription>{failure}</AlertDescription>
          </Alert>
        )}
        {devices.length === NONE ? null : (
          <>
            <ClaimDeviceList
              devices={devices}
              disabled={busy}
              claimingId={claimingId}
              onClaim={onClaim}
            />
            <FieldSeparator>{COPY.claim.or}</FieldSeparator>
          </>
        )}
        <DeviceLabelForm disabled={busy} saving={registering} onSubmit={onRegister} />
      </DialogContent>
    </Dialog>
  )
}
