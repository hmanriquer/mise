import { createFileRoute, Outlet } from "@tanstack/react-router"
import { AuthenticatedLayout } from "@/features/auth"
import { CatalogRefreshSection } from "@/features/catalog"
import { CLIENT_ONLY_ROUTE } from "@/features/shared"
import { OfflineSyncSection } from "@/features/sync"

// Every app screen lives here: the session guard plus the shell, and the offline layer that
// runs while the shell is open.
export const Route = createFileRoute("/_authenticated")({
  ...CLIENT_ONLY_ROUTE,
  component: () => (
    <AuthenticatedLayout>
      <OfflineSyncSection />
      <CatalogRefreshSection />
      <Outlet />
    </AuthenticatedLayout>
  ),
})
