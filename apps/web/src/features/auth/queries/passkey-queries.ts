import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useAuthDependencies } from "../providers/auth-provider"

// Better Auth reads, not /api/v1 data, so the list is never persisted for offline use.
export const PASSKEY_QUERY_KEYS = {
  all: ["auth", "passkeys"],
} as const

// Fails at once offline (and shows why) instead of waiting for the network.
const ALWAYS_RUN = "always"

export function usePasskeys() {
  const { gateway } = useAuthDependencies()
  return useQuery({
    queryKey: PASSKEY_QUERY_KEYS.all,
    queryFn: () => gateway.listPasskeys(),
    networkMode: ALWAYS_RUN,
  })
}

// The passkey added on this device, when it was added here.
export function useLocalPasskeyId(): string | null {
  return useAuthDependencies().memory.localPasskeyId()
}

function useRefreshPasskeys() {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: PASSKEY_QUERY_KEYS.all })
}

export function useRenamePasskey() {
  const { gateway } = useAuthDependencies()
  return useMutation({
    networkMode: ALWAYS_RUN,
    mutationFn: ({ id, name }: { id: string; name: string }) => gateway.renamePasskey(id, name),
    onSuccess: useRefreshPasskeys(),
  })
}

interface PasskeyDeletion {
  id: string
  // The owner saw the "última passkey" warning and confirmed.
  confirmLastPasskey: boolean
}

export function useDeletePasskey() {
  const { gateway, memory } = useAuthDependencies()
  return useMutation({
    networkMode: ALWAYS_RUN,
    mutationFn: async ({ id, confirmLastPasskey }: PasskeyDeletion) => {
      await gateway.deletePasskey(id, { confirmLastPasskey })
      if (memory.localPasskeyId() === id) {
        memory.forgetLocalPasskey()
      }
    },
    onSuccess: useRefreshPasskeys(),
  })
}
