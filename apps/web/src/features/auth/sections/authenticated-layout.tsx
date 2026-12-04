import { Navigate } from "@tanstack/react-router"
import { Spinner } from "@workspace/ui/components/spinner"
import type { ReactNode } from "react"
import { AppShell, ROUTES, SHARED_COPY } from "@/features/shared"
import { AccountMenu } from "../components/account-menu"
import { SessionExpiredBanner } from "../components/session-expired-banner"
import { SHELL_ACCESS } from "../helpers/resolve-shell-access"
import { SignedInOwnerProvider } from "../providers/signed-in-owner-provider"
import { useSignOut } from "../queries/account-mutations"
import { useShellAccess } from "../queries/session-query"
import { PasskeyPromptSection } from "./passkey-prompt-section"

export function AuthenticatedLayout({ children }: { children: ReactNode }) {
  const access = useShellAccess()
  const signOut = useSignOut()

  if (access === undefined) {
    return (
      <div className="flex min-h-svh items-center justify-center">
        <Spinner className="size-6" aria-label={SHARED_COPY.shell.loading} />
      </div>
    )
  }
  if (access.kind === SHELL_ACCESS.signInRequired) {
    return <Navigate to={ROUTES.login} replace />
  }

  return (
    <SignedInOwnerProvider value={access.owner}>
      <AppShell
        account={<AccountMenu ownerName={access.owner.name} onSignOut={() => signOut.mutate()} />}
        banner={access.kind === SHELL_ACCESS.sessionExpired ? <SessionExpiredBanner /> : null}
      >
        {children}
      </AppShell>
      {access.kind === SHELL_ACCESS.signedIn ? <PasskeyPromptSection /> : null}
    </SignedInOwnerProvider>
  )
}
