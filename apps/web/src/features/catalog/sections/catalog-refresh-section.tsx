import { useCatalogSnapshot } from "../queries/catalog-queries"

// Renders nothing: mounted with the signed-in shell so the catalog revalidates on app start,
// after login and on focus, even before a screen that sells is open.
export function CatalogRefreshSection() {
  useCatalogSnapshot()
  return null
}
