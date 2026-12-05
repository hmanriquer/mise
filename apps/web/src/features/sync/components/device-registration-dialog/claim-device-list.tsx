import { Alert02Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { Alert, AlertDescription } from "@workspace/ui/components/alert"
import { Button } from "@workspace/ui/components/button"
import { FieldDescription, FieldLegend, FieldSet } from "@workspace/ui/components/field"
import { Spinner } from "@workspace/ui/components/spinner"
import { SYNC_FEATURE_COPY } from "../../constants/copy"
import type { ClaimableDevice } from "./types"

const COPY = SYNC_FEATURE_COPY.deviceRegistration

interface ClaimDeviceListProps {
  devices: readonly ClaimableDevice[]
  disabled: boolean
  // The device being taken back right now, if any.
  claimingId: string | null
  onClaim: (deviceId: string) => void
}

// "Usar como dispositivo A · Mostrador": takes back a letter after the browser lost its storage.
export function ClaimDeviceList({ devices, disabled, claimingId, onClaim }: ClaimDeviceListProps) {
  return (
    <FieldSet className="gap-3">
      <FieldLegend variant="label">{COPY.claim.title}</FieldLegend>
      <FieldDescription>{COPY.claim.description}</FieldDescription>
      <Alert>
        <HugeiconsIcon icon={Alert02Icon} strokeWidth={2} />
        <AlertDescription>{COPY.claim.warning}</AlertDescription>
      </Alert>
      {devices.map((device) => (
        <Button
          key={device.id}
          type="button"
          variant="outline"
          className="min-h-11 justify-start"
          disabled={disabled}
          onClick={() => onClaim(device.id)}
        >
          {claimingId === device.id ? (
            <Spinner aria-label={COPY.saving} data-icon="inline-start" />
          ) : null}
          {COPY.claim.use(device.code, device.label)}
        </Button>
      ))}
    </FieldSet>
  )
}
