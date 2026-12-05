import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import type { AcceptCostSuggestionsRequest } from "@workspace/contracts"
import { CATALOG_ADMIN_QUERY_KEYS } from "../constants/catalog-admin-settings"
import { useCatalogAdminGateway, useRefreshCatalog } from "./catalog-admin-queries"

// Refetched on every open (no staleTime): a sale or an expense since the last one changes the ratio.
export function useCostSuggestions(open: boolean) {
  const gateway = useCatalogAdminGateway()
  return useQuery({
    queryKey: CATALOG_ADMIN_QUERY_KEYS.costSuggestions,
    queryFn: ({ signal }) => gateway.readCostSuggestions(signal),
    enabled: open,
  })
}

export function useAcceptCostSuggestions() {
  const gateway = useCatalogAdminGateway()
  const queryClient = useQueryClient()
  const refreshCatalog = useRefreshCatalog()
  return useMutation({
    mutationFn: async (items: AcceptCostSuggestionsRequest["items"]) =>
      (await gateway.acceptCostSuggestions({ items })).outcome,
    onSettled: () =>
      Promise.all([
        refreshCatalog(),
        queryClient.invalidateQueries({ queryKey: CATALOG_ADMIN_QUERY_KEYS.costSuggestions }),
      ]),
  })
}
