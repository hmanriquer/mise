import { queryOptions, useQuery } from "@tanstack/react-query"
import type { Channel } from "@workspace/contracts"
import { useCallback } from "react"
import { CATALOG_QUERY_KEYS } from "../constants/catalog-settings"
import { type CatalogDependencies, loadCatalogSnapshot } from "../helpers/load-catalog-snapshot"
import { toChannelCatalog } from "../helpers/to-channel-catalog"
import { useCatalogDependencies } from "../providers/catalog-provider"
import type { CatalogSnapshot } from "../types/catalog-snapshot"

const ALWAYS_RUN = "always"

// Always stale: every mount (app start, login) and window focus revalidates with the ETag,
// which costs one small query and a 304 when nothing changed.
export function catalogSnapshotQueryOptions(dependencies: CatalogDependencies) {
  return queryOptions({
    queryKey: CATALOG_QUERY_KEYS.snapshot,
    queryFn: () => loadCatalogSnapshot(dependencies),
    // Offline it still answers, from the stored snapshot.
    networkMode: ALWAYS_RUN,
  })
}

// Keeps the snapshot fresh while the shell is open, so selling works offline afterwards.
export function useCatalogSnapshot() {
  return useQuery(catalogSnapshotQueryOptions(useCatalogDependencies()))
}

// The catalog as one channel sells it; null until this device has fetched it once.
export function useCatalog(channel: Channel) {
  const select = useCallback(
    (snapshot: CatalogSnapshot | null) =>
      snapshot === null ? null : toChannelCatalog(snapshot.catalog, channel),
    [channel],
  )
  return useQuery({ ...catalogSnapshotQueryOptions(useCatalogDependencies()), select })
}
