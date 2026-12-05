import { createStore, del, get, set } from "idb-keyval"
import {
  PERSISTED_CACHE_DATABASE,
  PERSISTED_CACHE_OBJECT_STORE,
} from "../constants/query-persistence"
import type { PersistedCacheStorage } from "../types/persisted-cache-storage"

// A database of its own, so the persisted query cache never mixes with the sync outbox.
export function createIndexedDbCacheStorage(): PersistedCacheStorage {
  const store = createStore(PERSISTED_CACHE_DATABASE, PERSISTED_CACHE_OBJECT_STORE)
  return {
    getItem: (key) => get<string>(key, store),
    setItem: (key, value) => set(key, value, store),
    removeItem: (key) => del(key, store),
  }
}
