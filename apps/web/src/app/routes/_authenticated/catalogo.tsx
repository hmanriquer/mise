import { createFileRoute } from "@tanstack/react-router"
import { CLIENT_ONLY_ROUTE, ComingSoonSection, SHARED_COPY } from "@/features/shared"

export const Route = createFileRoute("/_authenticated/catalogo")({
  ...CLIENT_ONLY_ROUTE,
  component: () => <ComingSoonSection title={SHARED_COPY.nav.catalog} />,
})
