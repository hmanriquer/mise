import { useMutation } from "@tanstack/react-query"
import { REVOKE_ALL_SESSIONS_PATH } from "@workspace/contracts"
import { useApiClient } from "@/features/shared"
import { useAuthDependencies } from "../providers/auth-provider"
import type { PasswordChange } from "../types/password-change"
import { useForgetSession } from "./account-mutations"

const ALWAYS_RUN = "always"

export function useChangePassword() {
  const { gateway } = useAuthDependencies()
  return useMutation({
    networkMode: ALWAYS_RUN,
    mutationFn: (change: PasswordChange) => gateway.changePassword(change),
  })
}

// Mise's own route (not Better Auth's): it revokes every session, this one included, audits it
// and clears this browser's cookies. Queued sales stay in each device's outbox.
export function useRevokeAllSessions() {
  const api = useApiClient()
  const forgetSession = useForgetSession()
  return useMutation({
    networkMode: ALWAYS_RUN,
    mutationFn: async () => {
      await api.post(REVOKE_ALL_SESSIONS_PATH)
      await forgetSession()
    },
  })
}
