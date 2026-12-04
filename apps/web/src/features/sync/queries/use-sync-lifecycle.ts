import { useEffect } from "react"
import { useSyncDependencies } from "../providers/sync-provider"

// While the signed-in shell is open: read this device from storage, reconcile its folios when
// online, and run the sync engine with its triggers. Unmounting (sign out) stops them.
export function useSyncLifecycle(): void {
  const { engine, devices, network } = useSyncDependencies()

  useEffect(() => {
    void devices.load().then(() => (network.isOnline() ? devices.reconcile() : undefined))
    return engine.start()
  }, [engine, devices, network])
}
