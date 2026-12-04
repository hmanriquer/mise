import { Alert02Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { Alert, AlertDescription, AlertTitle } from "@workspace/ui/components/alert"
import { AUTH_COPY, SIGN_IN_FAILURE_COPY } from "../constants/copy"
import type { SignInResult } from "../types/auth-gateway"

export function SignInFailureAlert({ result }: { result: SignInResult | undefined }) {
  if (result === undefined || result.ok) {
    return null
  }
  return (
    <Alert variant="destructive">
      <HugeiconsIcon icon={Alert02Icon} strokeWidth={2} />
      <AlertTitle>{AUTH_COPY.errorTitle}</AlertTitle>
      <AlertDescription>{SIGN_IN_FAILURE_COPY[result.failure]}</AlertDescription>
    </Alert>
  )
}
