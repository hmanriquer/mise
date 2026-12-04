import { createContext, useContext } from "react"
import { EMPTY_DAY_SUMMARY } from "../helpers/today-overview"
import type { HomeDataSource } from "../types/today"

// The default when nothing is injected: an empty day, with no network and no storage.
export const emptyDayDataSource: HomeDataSource = {
  fetchDaySummary: async () => EMPTY_DAY_SUMMARY,
  listLocalTickets: async () => [],
}

const HomeDataSourceContext = createContext<HomeDataSource>(emptyDayDataSource)

export const HomeDataSourceProvider = HomeDataSourceContext

export function useHomeDataSource(): HomeDataSource {
  return useContext(HomeDataSourceContext)
}
