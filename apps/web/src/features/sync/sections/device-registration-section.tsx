import { DEVICE_PHASE, SYNC_PHASE, useDeviceIdentity, useSyncStatus } from "@/features/shared"
import { DeviceRegistrationDialog } from "../components/device-registration-dialog"
import {
  describeClaimFailure,
  describeRegistrationFailure,
} from "../helpers/describe-registration-failure"
import { useActiveDevices, useClaimDevice, useRegisterDevice } from "../queries/device-queries"

const NO_DEVICES = [] as const

// A signed-in start on a device with nothing stored: it registers as a new device or, after its
// storage was cleared, takes back its old letter. Both need the server, so the dialog waits for
// a connection.
export function DeviceRegistrationSection() {
  const identity = useDeviceIdentity()
  const syncStatus = useSyncStatus()
  const open =
    identity.phase === DEVICE_PHASE.unregistered && syncStatus.phase !== SYNC_PHASE.offline
  const register = useRegisterDevice()
  const claim = useClaimDevice()
  const activeDevices = useActiveDevices(open)

  return (
    <DeviceRegistrationDialog
      open={open}
      devices={activeDevices.data ?? NO_DEVICES}
      registering={register.isPending}
      claimingId={claim.isPending ? (claim.variables ?? null) : null}
      failure={
        describeClaimFailure(claim.data, claim.error) ??
        describeRegistrationFailure(register.data, register.error)
      }
      onRegister={(label) => {
        claim.reset()
        register.mutate(label)
      }}
      onClaim={(deviceId) => {
        register.reset()
        claim.mutate(deviceId)
      }}
    />
  )
}
