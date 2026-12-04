// How often a device with queued entries tries again on its own.
export const SYNC_INTERVAL_MS = 60_000
// The first retry after a failure waits about this long; each failure doubles it.
export const SYNC_BACKOFF_BASE_MS = 2_000
export const SYNC_BACKOFF_MAX_MS = 5 * 60_000
// Order lines per POST /sync. The server inserts ~10 lines per D1 statement, so 200 lines stay
// near 20 statements and one request keeps well inside D1's per-invocation query budget.
// A single order (at most ORDER_MAX_LINES) always fits.
export const SYNC_MAX_LINES_PER_REQUEST = 200
// Another tab may take the same folio between reading and writing the counter.
export const FOLIO_ALLOCATION_ATTEMPTS = 3
export const FIRST_FOLIO_SEQ = 1
