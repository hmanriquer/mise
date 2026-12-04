import { createAsyncStoragePersister } from "@tanstack/query-async-storage-persister"
import { defaultShouldDehydrateQuery, type Query } from "@tanstack/react-query"
import type { PersistQueryClientOptions } from "@tanstack/react-query-persist-client"
import {
  PERSIST_OFFLINE_META_KEY,
  PERSISTED_CACHE_KEY,
  PERSISTED_CACHE_MAX_AGE_MS,
  PERSISTED_CACHE_VERSION,
} from "../constants/query-persistence"
import type { PersistedCacheStorage } from "../types/persisted-cache-storage"

export type QueryPersistOptions = Omit<PersistQueryClientOptions, "queryClient">

// Spread into a query's options to keep its last result for offline views. The cache must
// outlive the persisted copy, or TanStack Query drops it before it is ever saved.
export const OFFLINE_PERSISTED_QUERY = {
  meta: { [PERSIST_OFFLINE_META_KEY]: true },
  gcTime: PERSISTED_CACHE_MAX_AGE_MS,
} as const

export function isPersistableQuery(query: Query): boolean {
  return defaultShouldDehydrateQuery(query) && query.meta?.[PERSIST_OFFLINE_META_KEY] === true
}

export function createQueryPersistOptions(storage: PersistedCacheStorage): QueryPersistOptions {
  return {
    persister: createAsyncStoragePersister({ storage, key: PERSISTED_CACHE_KEY }),
    maxAge: PERSISTED_CACHE_MAX_AGE_MS,
    buster: PERSISTED_CACHE_VERSION,
    dehydrateOptions: {
      shouldDehydrateQuery: isPersistableQuery,
      shouldDehydrateMutation: () => false,
    },
  }
}
