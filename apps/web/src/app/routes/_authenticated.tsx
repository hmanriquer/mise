import { createFileRoute, Outlet } from "@tanstack/react-router"
import { AuthenticatedLayout } from "@/features/auth"
import { CLIENT_ONLY_ROUTE } from "@/features/shared"

// Every app screen lives here: the session guard plus the shell.
export const Route = createFileRoute("/_authenticated")({
  ...CLIENT_ONLY_ROUTE,
  component: () => (
    <AuthenticatedLayout>
      <Outlet />
    </AuthenticatedLayout>
  ),
})
