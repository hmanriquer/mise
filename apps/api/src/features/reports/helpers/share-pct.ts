import { MAX_PERCENT } from "@workspace/contracts"

// Shares are shown with one decimal, e.g. 55.1%.
const DECIMALS_FACTOR = 10

export function sharePct(part: number, whole: number): number {
  if (whole === 0) {
    return 0
  }
  return Math.round((part / whole) * MAX_PERCENT * DECIMALS_FACTOR) / DECIMALS_FACTOR
}
