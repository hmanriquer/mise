import { EDIT_OUTCOME, EDIT_TIME_STEP_MS, VERSION_STEP } from "../constants/catalog-edit"
import type { EditResult } from "../types/edit-result"

export function saved<T>(value: T): EditResult<T> {
  return { outcome: EDIT_OUTCOME.saved, value }
}

export function notFound<T>(): EditResult<T> {
  return { outcome: EDIT_OUTCOME.notFound }
}

export function stale<T>(staleIds: string[]): EditResult<T> {
  return { outcome: EDIT_OUTCOME.stale, staleIds }
}

// After a conditional update matched nothing: either the row is gone or its version moved.
export function missedUpdate<T>(id: string, currentVersion: number | undefined): EditResult<T> {
  return currentVersion === undefined ? notFound() : stale([id])
}

// The catalog ETag hashes the latest `updated_at`, so each save must stamp a later time
// than any earlier one, even within the same millisecond or behind a skewed clock.
export function toEditTime(now: number, lastUpdatedAt: number): number {
  return Math.max(now, lastUpdatedAt + EDIT_TIME_STEP_MS)
}

export function nextVersion(version: number): number {
  return version + VERSION_STEP
}
