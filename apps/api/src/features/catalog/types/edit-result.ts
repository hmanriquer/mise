import type { EDIT_OUTCOME } from "../constants/catalog-edit"

export type EditResult<T> =
  | { outcome: typeof EDIT_OUTCOME.saved; value: T }
  | { outcome: typeof EDIT_OUTCOME.notFound }
  | { outcome: typeof EDIT_OUTCOME.stale; staleIds: string[] }

// The time every row touched by one save is stamped with; see `toEditTime`.
export interface EditClock {
  now(): Promise<number>
}
