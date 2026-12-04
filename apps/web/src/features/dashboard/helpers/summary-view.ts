import type { FetchStatus } from "@tanstack/react-query"
import type { ReportSummary } from "@workspace/contracts"

export const SUMMARY_VIEW = {
  loading: "loading",
  unavailable: "unavailable",
  ready: "ready",
} as const

const PAUSED: FetchStatus = "paused"

export type SummaryView =
  | { kind: typeof SUMMARY_VIEW.loading }
  // Nothing to show: offline with no saved copy of this period, or the request failed.
  | { kind: typeof SUMMARY_VIEW.unavailable; offline: boolean }
  // `savedAt` is set when the numbers are a saved copy that could not be refreshed.
  | { kind: typeof SUMMARY_VIEW.ready; summary: ReportSummary; savedAt: number | null }

export interface SummaryQueryState {
  data: ReportSummary | undefined
  dataUpdatedAt: number
  isError: boolean
  fetchStatus: FetchStatus
}

// Offline or failing with a saved result, the tablero keeps the saved numbers and says how old
// they are instead of showing an error. The device can be offline while the saved copy is still
// fresh enough that TanStack Query never tried (and so never paused) a request.
export function toSummaryView(query: SummaryQueryState, deviceOffline: boolean): SummaryView {
  const offline = deviceOffline || query.fetchStatus === PAUSED
  if (query.data !== undefined) {
    const stale = offline || query.isError
    return {
      kind: SUMMARY_VIEW.ready,
      summary: query.data,
      savedAt: stale ? query.dataUpdatedAt : null,
    }
  }
  if (offline || query.isError) {
    return { kind: SUMMARY_VIEW.unavailable, offline }
  }
  return { kind: SUMMARY_VIEW.loading }
}
