import {
  REPORT_PERIOD,
  REPORT_SUMMARY_PATH,
  reportSummarySchema,
  toBusinessDate,
} from "@workspace/contracts"
import type { KyInstance } from "ky"
import type { Clock } from "@/features/shared"
import type { HomeDataSource, RecentTicket } from "../types/today"

interface ApiHomeDataSourceDependencies {
  api: KyInstance
  clock: Clock
}

const NO_LOCAL_TICKETS: RecentTicket[] = []

// The day summary comes from the reports API (#16). This device's local orders arrive with the
// offline client (#9); until then the list is empty.
export function createApiHomeDataSource({
  api,
  clock,
}: ApiHomeDataSourceDependencies): HomeDataSource {
  return {
    async fetchDaySummary() {
      const response = await api
        .get(REPORT_SUMMARY_PATH, {
          searchParams: { period: REPORT_PERIOD.day, date: toBusinessDate(clock.now()) },
        })
        .json()
      const { salesCents, orderCount, averageTicketCents } =
        reportSummarySchema.parse(response).totals
      return { salesCents, orderCount, averageTicketCents }
    },
    listLocalTickets: async () => NO_LOCAL_TICKETS,
  }
}
