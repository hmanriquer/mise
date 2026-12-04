import { createFileRoute, redirect } from "@tanstack/react-router"
import { CLIENT_ONLY_ROUTE, ROUTES } from "@/features/shared"

// The SPEC's login path; the locked mocks moved it to /login.
export const Route = createFileRoute("/entrar")({
  ...CLIENT_ONLY_ROUTE,
  beforeLoad: () => {
    throw redirect({ to: ROUTES.login, replace: true })
  },
})
