import { SYNC_BACKOFF_BASE_MS, SYNC_BACKOFF_MAX_MS } from "../constants/sync-settings"

const FIRST_FAILURE = 1
const DOUBLING = 2
const HALF = 2

export type RandomSource = () => number

// Exponential backoff with "equal jitter": half the ceiling is fixed and half is random, so
// devices that failed together spread out but never retry instantly.
export function backoffDelayMs(consecutiveFailures: number, random: RandomSource): number {
  const exponent = Math.max(consecutiveFailures, FIRST_FAILURE) - FIRST_FAILURE
  const ceiling = Math.min(SYNC_BACKOFF_MAX_MS, SYNC_BACKOFF_BASE_MS * DOUBLING ** exponent)
  return Math.round(ceiling / HALF + (random() * ceiling) / HALF)
}
