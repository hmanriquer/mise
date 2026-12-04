import { useMutation } from "@tanstack/react-query"
import { useSyncDependencies } from "../providers/sync-provider"

export function useRegisterDevice() {
  const { devices } = useSyncDependencies()
  return useMutation({ mutationFn: (label: string) => devices.register(label) })
}

// Stores a new label for this device after the server accepted it (Ajustes → Dispositivos).
export function useRelabelLocalDevice(): (label: string) => Promise<void> {
  const { devices } = useSyncDependencies()
  return (label) => devices.relabel(label)
}
