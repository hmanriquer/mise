import { useQuery, useQueryClient } from "@tanstack/react-query"
import { useCallback, useMemo } from "react"
import { CATALOG_QUERY_KEYS } from "@/features/catalog"
import { useApiClient } from "@/features/shared"
import { CATALOG_ADMIN_QUERY_KEYS } from "../constants/catalog-admin-settings"
import { createCatalogAdminGateway } from "../helpers/create-catalog-admin-gateway"

export function useCatalogAdminGateway() {
  const api = useApiClient()
  return useMemo(() => createCatalogAdminGateway(api), [api])
}

// Online only: there is no stored copy, so offline the page shows its online-only state.
export function useCatalogEditor(online: boolean) {
  const gateway = useCatalogAdminGateway()
  return useQuery({
    queryKey: CATALOG_ADMIN_QUERY_KEYS.editor,
    queryFn: ({ signal }) => gateway.readEditor(signal),
    enabled: online,
  })
}

// After any edit (or a 409): reload the editor, and revalidate this device's selling catalog
// with its ETag so Vender shows the new prices without waiting for the next refresh.
export function useRefreshCatalog() {
  const queryClient = useQueryClient()
  return useCallback(
    () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: CATALOG_ADMIN_QUERY_KEYS.editor }),
        queryClient.invalidateQueries({ queryKey: CATALOG_QUERY_KEYS.snapshot }),
      ]),
    [queryClient],
  )
}
