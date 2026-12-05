// Events per POST /sync. The server answers 413 above this.
export const SYNC_BATCH_SIZE = 25
// A sale stamped further ahead of the server clock than this is accepted with `clock_skew`.
export const MAX_CLOCK_SKEW_MS = 5 * 60 * 1000
// $50,000.00: anything above is a typo, not an expense of a food stand.
export const EXPENSE_MAX_CENTS = 5_000_000
export const ORDER_MIN_QUANTITY = 1
export const ORDER_MAX_LINES = 50
export const SHORT_TEXT_MAX_LENGTH = 80
export const LONG_TEXT_MAX_LENGTH = 280
