import { useMutation } from "@tanstack/react-query"
import { useSyncDependencies } from "../providers/sync-provider"

export function useRegisterDevice() {
  const { devices } = useSyncDependencies()
  return useMutation({ mutationFn: (label: string) => devices.register(label) })
}
