import { Alert02Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { Link } from "@tanstack/react-router"
import { Alert, AlertAction, AlertDescription, AlertTitle } from "@workspace/ui/components/alert"
import { buttonVariants } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"
import { ROUTES } from "@/features/shared"
import { AUTH_COPY } from "../constants/copy"

// Non-blocking: selling keeps working; only syncing needs a fresh session.
export function SessionExpiredBanner() {
  return (
    <div className="px-6 pt-6">
      <Alert>
        <HugeiconsIcon icon={Alert02Icon} strokeWidth={2} />
        <AlertTitle>{AUTH_COPY.sessionExpired.title}</AlertTitle>
        <AlertDescription>{AUTH_COPY.sessionExpired.description}</AlertDescription>
        <AlertAction>
          <Link
            to={ROUTES.login}
            className={cn(buttonVariants({ variant: "outline" }), "min-h-11")}
          >
            {AUTH_COPY.sessionExpired.action}
          </Link>
        </AlertAction>
      </Alert>
    </div>
  )
}
