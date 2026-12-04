import { FingerPrintIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { Button } from "@workspace/ui/components/button"
import { Spinner } from "@workspace/ui/components/spinner"
import { AUTH_COPY } from "../constants/copy"
import { usePasskeySignIn } from "../queries/sign-in-mutations"
import { SignInFailureAlert } from "./sign-in-failure-alert"

interface PasskeySignInPanelProps {
  onUsePassword: () => void
}

export function PasskeySignInPanel({ onUsePassword }: PasskeySignInPanelProps) {
  const signIn = usePasskeySignIn()

  return (
    <div className="flex flex-col gap-4">
      <Button
        type="button"
        className="min-h-14 w-full text-base"
        disabled={signIn.isPending}
        onClick={() => signIn.mutate()}
      >
        {signIn.isPending ? (
          <Spinner aria-label={AUTH_COPY.signingIn} data-icon="inline-start" />
        ) : (
          <HugeiconsIcon icon={FingerPrintIcon} strokeWidth={2} data-icon="inline-start" />
        )}
        {AUTH_COPY.passkey.signIn}
      </Button>
      <p className="text-center text-sm text-muted-foreground">{AUTH_COPY.passkey.hint}</p>
      <SignInFailureAlert result={signIn.data} />
      <Button type="button" variant="link" className="min-h-11 w-full" onClick={onUsePassword}>
        {AUTH_COPY.passkey.usePassword}
      </Button>
    </div>
  )
}
