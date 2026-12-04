import { createFileRoute } from "@tanstack/react-router"
import { LoginSection, loginModeOf, loginSearchSchema } from "@/features/auth"
import { CLIENT_ONLY_ROUTE } from "@/features/shared"

export const Route = createFileRoute("/login")({
  ...CLIENT_ONLY_ROUTE,
  validateSearch: loginSearchSchema,
  component: LoginRoute,
})

function LoginRoute() {
  return <LoginSection mode={loginModeOf(Route.useSearch())} />
}
