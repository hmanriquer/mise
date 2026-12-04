import { useQuery } from "@tanstack/react-query"
import { combineTodayTotals, EMPTY_DAY_SUMMARY, latestTickets } from "../helpers/today-overview"
import { useHomeDataSource } from "../providers/home-data-source-provider"
import type { RecentTicket, TodaySummary } from "../types/today"

export const HOME_QUERY_KEYS = {
  daySummary: ["home", "day-summary"],
  localTickets: ["home", "local-tickets"],
} as const

const NO_TICKETS: RecentTicket[] = []

export interface TodayOverview {
  totals: TodaySummary
  tickets: RecentTicket[]
}

export function useTodayOverview(): TodayOverview {
  const source = useHomeDataSource()
  const summary = useQuery({
    queryKey: HOME_QUERY_KEYS.daySummary,
    queryFn: () => source.fetchDaySummary(),
  })
  const tickets = useQuery({
    queryKey: HOME_QUERY_KEYS.localTickets,
    queryFn: () => source.listLocalTickets(),
    // Local data: it must load offline as well.
    networkMode: "always",
  })
  const localTickets = tickets.data ?? NO_TICKETS

  return {
    totals: combineTodayTotals(summary.data ?? EMPTY_DAY_SUMMARY, localTickets),
    tickets: latestTickets(localTickets),
  }
}
