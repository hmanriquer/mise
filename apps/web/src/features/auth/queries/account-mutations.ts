import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useNavigate } from "@tanstack/react-router"
import { isPersistableQuery, ROUTES } from "@/features/shared"
import { useAuthDependencies } from "../providers/auth-provider"
import { SESSION_STATE, type SessionCheck } from "../types/auth-gateway"
import { SESSION_QUERY_KEY } from "./session-query"

const ALWAYS_RUN = "always"

export function useAddPasskey() {
  const { gateway, memory } = useAuthDependencies()
  return useMutation({
    networkMode: ALWAYS_RUN,
    mutationFn: async (name: string) => {
      const result = await gateway.addPasskey(name)
      if (result.ok) {
        memory.rememberLocalPasskey()
      }
      return result
    },
  })
}

export function useSignOut() {
  const { gateway, memory } = useAuthDependencies()
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  return useMutation({
    networkMode: ALWAYS_RUN,
    mutationFn: async () => {
      // Signing out offline still forgets the owner here; the server session then just expires.
      await gateway.signOut().catch(() => undefined)
      memory.forgetSignedInOwner()
      // The persister mirrors the cache to IndexedDB, so this also clears the offline copy.
      queryClient.removeQueries({ predicate: isPersistableQuery })
      queryClient.setQueryData<SessionCheck>(SESSION_QUERY_KEY, {
        state: SESSION_STATE.unauthenticated,
      })
      await navigate({ to: ROUTES.login })
    },
  })
}
