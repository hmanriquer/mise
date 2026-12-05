import { keepPreviousData, queryOptions, useQuery } from "@tanstack/react-query"
import type { ExpenseCategory, ExpenseListQuery } from "@workspace/contracts"
import type { KyInstance } from "ky"
import { type PeriodView, reportSummaryQueryOptions } from "@/features/dashboard"
import { useApiClient } from "@/features/shared"
import { EXPENSE_LIST_STALE_TIME_MS } from "../constants/expense-settings"
import { fetchExpenseList } from "./expense-requests"

export const EXPENSES_QUERY_KEYS = {
  all: ["expenses"],
  list: (query: ExpenseListQuery) => [...EXPENSES_QUERY_KEYS.all, "list", query] as const,
} as const

// GET /expenses for the period on screen, its category filter and page.
export function toExpenseListQuery(
  view: PeriodView,
  category: ExpenseCategory | undefined,
  page: number,
): ExpenseListQuery {
  return { ...view.range, category, page }
}

// Online only: editing and deleting need the current version, so the list is never persisted.
export function expenseListQueryOptions(api: KyInstance, query: ExpenseListQuery) {
  return queryOptions({
    queryKey: EXPENSES_QUERY_KEYS.list(query),
    queryFn: ({ signal }) => fetchExpenseList(api, query, signal),
    staleTime: EXPENSE_LIST_STALE_TIME_MS,
    // Paging or filtering keeps the last rows on screen until the next ones arrive.
    placeholderData: keepPreviousData,
  })
}

export function useExpenseList(query: ExpenseListQuery) {
  return useQuery(expenseListQueryOptions(useApiClient(), query))
}

// "Insumos por consumir" is all-time and comes from the report the tablero already caches.
export function useSuppliesBalance(view: PeriodView): number | undefined {
  const api = useApiClient()
  const query = useQuery({
    ...reportSummaryQueryOptions(api, view.period, view.range),
    select: (summary) => summary.suppliesBalanceCents,
  })
  return query.data
}
