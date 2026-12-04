import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useNavigate } from "@tanstack/react-router"
import { ROUTES } from "@/features/shared"
import { refinePasskeyFailure } from "../helpers/to-sign-in-failure"
import { useAuthDependencies } from "../providers/auth-provider"
import type { SignInResult } from "../types/auth-gateway"
import type { PasswordCredentials } from "../types/password-credentials"
import { sessionQueryOptions } from "./session-query"

// Sign-in calls must run offline too, so they report "unreachable" instead of pausing.
const ALWAYS_RUN = "always"

const FRESH = 0

// The session is fetched before navigating, so the guard never acts on a cached signed-out answer.
function useCompleteSignIn() {
  const dependencies = useAuthDependencies()
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  return async () => {
    await queryClient.fetchQuery({ ...sessionQueryOptions(dependencies), staleTime: FRESH })
    await navigate({ to: ROUTES.home })
  }
}

function usePasskeySignInWith(signIn: () => Promise<SignInResult>) {
  const { memory } = useAuthDependencies()
  const completeSignIn = useCompleteSignIn()
  return useMutation({
    networkMode: ALWAYS_RUN,
    mutationFn: async (): Promise<SignInResult> => {
      const result = await signIn()
      if (result.ok) {
        memory.rememberLocalPasskey()
        await completeSignIn()
        return result
      }
      return { ok: false, failure: refinePasskeyFailure(result.failure, memory.hasLocalPasskey()) }
    },
  })
}

export function usePasskeySignIn() {
  const { gateway } = useAuthDependencies()
  return usePasskeySignInWith(() => gateway.signInWithPasskey())
}

export function usePasskeyAutofillSignIn() {
  const { gateway } = useAuthDependencies()
  return usePasskeySignInWith(() => gateway.signInWithPasskeyAutofill())
}

export function usePasswordSignIn() {
  const { gateway, memory } = useAuthDependencies()
  const completeSignIn = useCompleteSignIn()
  return useMutation({
    networkMode: ALWAYS_RUN,
    mutationFn: async (credentials: PasswordCredentials): Promise<SignInResult> => {
      const result = await gateway.signInWithPassword(credentials)
      if (result.ok) {
        // A password sign-in asks again for a passkey on this device, even if dismissed before.
        memory.resetPasskeyPrompt()
        await completeSignIn()
      }
      return result
    },
  })
}
