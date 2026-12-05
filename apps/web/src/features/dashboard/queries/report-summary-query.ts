import { queryOptions, useQuery } from "@tanstack/react-query"
import {
  type DateRange,
  REPORT_SUMMARY_PATH,
  type ReportPeriod,
  reportSummarySchema,
} from "@workspace/contracts"
import type { KyInstance } from "ky"
import { OFFLINE_PERSISTED_QUERY, useApiClient } from "@/features/shared"
import type { SummaryQueryState } from "../helpers/summary-view"

// Flipping back to a period just seen reuses it instead of spending another D1 read.
const SUMMARY_STALE_TIME_MS = 60_000

export const DASHBOARD_QUERY_KEYS = {
  all: ["dashboard"],
  // Keyed by the range's first day, so any date inside a period shares one cached result.
  summary: (period: ReportPeriod, range: DateRange) =>
    [...DASHBOARD_QUERY_KEYS.all, "summary", period, range.from] as const,
} as const

export function reportSummaryQueryOptions(api: KyInstance, period: ReportPeriod, range: DateRange) {
  return queryOptions({
    queryKey: DASHBOARD_QUERY_KEYS.summary(period, range),
    queryFn: async ({ signal }) => {
      const response = await api
        .get(REPORT_SUMMARY_PATH, { searchParams: { period, date: range.from }, signal })
        .json()
      return reportSummarySchema.parse(response)
    },
    staleTime: SUMMARY_STALE_TIME_MS,
    ...OFFLINE_PERSISTED_QUERY,
  })
}

export function useReportSummary(period: ReportPeriod, range: DateRange) {
  const api = useApiClient()
  const query = useQuery(reportSummaryQueryOptions(api, period, range))
  const state: SummaryQueryState = {
    data: query.data,
    dataUpdatedAt: query.dataUpdatedAt,
    isError: query.isError,
    fetchStatus: query.fetchStatus,
  }
  return { state, refetch: query.refetch }
}
