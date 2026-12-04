const MS_PER_DAY = 86_400_000
const PERSISTED_CACHE_DAYS = 7

// Long enough to read last week's tablero on a device that stayed offline.
export const PERSISTED_CACHE_MAX_AGE_MS = PERSISTED_CACHE_DAYS * MS_PER_DAY
// Bump when a persisted response's shape changes, so old caches are dropped instead of misread.
export const PERSISTED_CACHE_VERSION = "1"
export const PERSISTED_CACHE_KEY = "mise-query-cache"
export const PERSISTED_CACHE_DATABASE = "mise-query-cache"
export const PERSISTED_CACHE_OBJECT_STORE = "entries"

// Only queries that opt in are saved, so the session and anything else private never reach disk.
export const PERSIST_OFFLINE_META_KEY = "persistOffline"
