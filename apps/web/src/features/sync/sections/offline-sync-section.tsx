import { useSyncLifecycle } from "../queries/use-sync-lifecycle"
import { DeviceRegistrationSection } from "./device-registration-section"

// Mounted once with the signed-in shell: runs the outbox sync and registers the device.
export function OfflineSyncSection() {
  useSyncLifecycle()
  return <DeviceRegistrationSection />
}
