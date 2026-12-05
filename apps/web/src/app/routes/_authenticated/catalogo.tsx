import { createFileRoute } from "@tanstack/react-router"
import { CatalogSection } from "@/features/catalog-admin"
import { CLIENT_ONLY_ROUTE } from "@/features/shared"

export const Route = createFileRoute("/_authenticated/catalogo")({
  ...CLIENT_ONLY_ROUTE,
  component: CatalogSection,
})
