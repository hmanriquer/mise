import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useNavigate } from "@tanstack/react-router"
import { isPersistableQuery, ROUTES } from "@/features/shared"
import { useAuthDependencies } from "../providers/auth-provider"
import { SESSION_STATE, type SessionCheck } from "../types/auth-gateway"
import { PASSKEY_QUERY_KEYS } from "./passkey-queries"
import { SESSION_QUERY_KEY } from "./session-query"

const ALWAYS_RUN = "always"

export function useAddPasskey() {
  const { gateway, memory } = useAuthDependencies()
  const queryClient = useQueryClient()
  return useMutation({
    networkMode: ALWAYS_RUN,
    mutationFn: async (name: string) => {
      const result = await gateway.addPasskey(name)
      if (result.ok) {
        memory.rememberLocalPasskeyId(result.passkeyId)
      }
      return result
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: PASSKEY_QUERY_KEYS.all }),
  })
}

// Forgets the signed-in owner on this device and goes to /login, once the server side is done.
export function useForgetSession() {
  const { memory } = useAuthDependencies()
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  return async () => {
    memory.forgetSignedInOwner()
    // The persister mirrors the cache to IndexedDB, so this also clears the offline copy.
    queryClient.removeQueries({ predicate: isPersistableQuery })
    queryClient.setQueryData<SessionCheck>(SESSION_QUERY_KEY, {
      state: SESSION_STATE.unauthenticated,
    })
    await navigate({ to: ROUTES.login })
  }
}

export function useSignOut() {
  const { gateway } = useAuthDependencies()
  const forgetSession = useForgetSession()
  return useMutation({
    networkMode: ALWAYS_RUN,
    mutationFn: async () => {
      // Signing out offline still forgets the owner here; the server session then just expires.
      await gateway.signOut().catch(() => undefined)
      await forgetSession()
    },
  })
}
