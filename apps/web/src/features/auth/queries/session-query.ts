import { type QueryClient, queryOptions, useQuery } from "@tanstack/react-query"
import { resolveShellAccess, type ShellAccess } from "../helpers/resolve-shell-access"
import { type AuthDependencies, useAuthDependencies } from "../providers/auth-provider"
import { SESSION_STATE, type SessionCheck } from "../types/auth-gateway"

export const SESSION_QUERY_KEY = ["auth", "session"] as const
const SESSION_STALE_TIME_MS = 60_000

export function sessionQueryOptions({ gateway, memory }: AuthDependencies) {
  return queryOptions({
    queryKey: SESSION_QUERY_KEY,
    queryFn: async (): Promise<SessionCheck> => {
      const check = await gateway.checkSession()
      if (check.state === SESSION_STATE.authenticated) {
        memory.rememberSignedInOwner(check.owner)
      }
      return check
    },
    // The check must run offline too: "unreachable" is what lets the shell open without network.
    networkMode: "always",
    retry: false,
    staleTime: SESSION_STALE_TIME_MS,
  })
}

// Called when any /api/v1 request answers 401: the server no longer knows this session.
export function markSessionExpired(queryClient: QueryClient): void {
  queryClient.setQueryData<SessionCheck>(SESSION_QUERY_KEY, {
    state: SESSION_STATE.unauthenticated,
  })
}

export function useShellAccess(): ShellAccess | undefined {
  const dependencies = useAuthDependencies()
  const { data } = useQuery(sessionQueryOptions(dependencies))
  if (data === undefined) {
    return undefined
  }
  return resolveShellAccess(data, dependencies.memory.readSignedInOwner())
}
