import { DEVICE_PHASE, SYNC_PHASE, useDeviceIdentity, useSyncStatus } from "@/features/shared"
import { DeviceLabelDialog } from "../components/device-label-dialog"
import { describeRegistrationFailure } from "../helpers/describe-registration-failure"
import { useRegisterDevice } from "../queries/device-mutations"

// First signed-in start on a device with nothing stored: it asks for a label and registers.
// Registering needs the server, so the dialog waits for a connection.
export function DeviceRegistrationSection() {
  const identity = useDeviceIdentity()
  const syncStatus = useSyncStatus()
  const register = useRegisterDevice()
  const open =
    identity.phase === DEVICE_PHASE.unregistered && syncStatus.phase !== SYNC_PHASE.offline

  return (
    <DeviceLabelDialog
      open={open}
      saving={register.isPending}
      failure={describeRegistrationFailure(register.data, register.error)}
      onSubmit={(label) => register.mutate(label)}
    />
  )
}
