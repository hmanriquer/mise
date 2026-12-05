// Pesos as typed, with at most two decimals ("350", "350.5", "350.50"). The upper limit is
// EXPENSE_MAX_CENTS, checked in centavos.
export const EXPENSE_AMOUNT_PATTERN = /^\d+(?:\.\d{1,2})?$/

// An expense dated another day is stamped at midday UTC: 06:00 in Mexico City, still that day.
export const PICKED_DAY_TIME_SUFFIX = "T12:00:00.000Z"

// The category filter's "Todas las categorías" option: no category in the query.
export const ALL_CATEGORIES = "all"

// Coming back to a period just seen reuses it; any write invalidates it anyway.
export const EXPENSE_LIST_STALE_TIME_MS = 30_000
