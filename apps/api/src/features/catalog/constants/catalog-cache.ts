export const CATALOG_VERSION_HASH_ALGORITHM = "SHA-256"

export const ETAG_HEADER = "ETag"
export const IF_NONE_MATCH_HEADER = "If-None-Match"
export const CACHE_CONTROL_HEADER = "Cache-Control"
// Devices may keep the catalog, but must revalidate it with the ETag before every use.
export const CATALOG_CACHE_CONTROL = "private, no-cache"
