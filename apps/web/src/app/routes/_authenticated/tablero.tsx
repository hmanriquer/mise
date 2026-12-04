import { createFileRoute } from "@tanstack/react-router"
import { DashboardSection, dashboardSearchSchema } from "@/features/dashboard"
import { CLIENT_ONLY_ROUTE } from "@/features/shared"

export const Route = createFileRoute("/_authenticated/tablero")({
  ...CLIENT_ONLY_ROUTE,
  validateSearch: dashboardSearchSchema,
  component: DashboardPage,
})

function DashboardPage() {
  const navigate = Route.useNavigate()
  return (
    <DashboardSection
      search={Route.useSearch()}
      onSearchChange={(search) => navigate({ search })}
    />
  )
}
