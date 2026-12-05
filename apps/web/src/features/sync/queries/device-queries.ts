import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useSyncDependencies } from "../providers/sync-provider"

export const DEVICE_QUERY_KEYS = {
  active: ["sync", "active-devices"],
} as const

export function useRegisterDevice() {
  const { devices } = useSyncDependencies()
  return useMutation({ mutationFn: (label: string) => devices.register(label) })
}

// The devices the registration dialog offers to take back; fetched only while it is open.
export function useActiveDevices(enabled: boolean) {
  const { devices } = useSyncDependencies()
  return useQuery({
    queryKey: DEVICE_QUERY_KEYS.active,
    queryFn: () => devices.listActive(),
    enabled,
  })
}

// A refused claim (revoked or gone meanwhile) refreshes the choices.
export function useClaimDevice() {
  const { devices } = useSyncDependencies()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (deviceId: string) => devices.claim(deviceId),
    onSettled: () => queryClient.invalidateQueries({ queryKey: DEVICE_QUERY_KEYS.active }),
  })
}

// Stores a new label for this device after the server accepted it (Ajustes → Dispositivos).
export function useRelabelLocalDevice(): (label: string) => Promise<void> {
  const { devices } = useSyncDependencies()
  return (label) => devices.relabel(label)
}
