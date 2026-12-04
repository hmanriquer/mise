import type { NetworkStatusSource } from "@/features/shared"
import {
  CATALOG_FETCH_OUTCOME,
  type CatalogGateway,
  type CatalogSnapshot,
  type CatalogSnapshotStore,
} from "../types/catalog-snapshot"

export interface CatalogDependencies {
  store: CatalogSnapshotStore
  gateway: CatalogGateway
  network: NetworkStatusSource
}

// The stored snapshot, revalidated with its ETag when online. A failed fetch keeps selling
// from the snapshot; null only when this device never got a catalog.
export async function loadCatalogSnapshot({
  store,
  gateway,
  network,
}: CatalogDependencies): Promise<CatalogSnapshot | null> {
  const stored = await store.read()
  if (!network.isOnline()) {
    return stored
  }
  try {
    const fetched = await gateway.fetch(stored?.etag ?? null)
    if (fetched.outcome === CATALOG_FETCH_OUTCOME.notModified) {
      return stored
    }
    await store.save(fetched.snapshot)
    return fetched.snapshot
  } catch {
    return stored
  }
}
