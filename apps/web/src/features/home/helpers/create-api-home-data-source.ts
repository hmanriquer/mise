import {
  REPORT_PERIOD,
  REPORT_SUMMARY_PATH,
  reportSummarySchema,
  toBusinessDate,
} from "@workspace/contracts"
import type { KyInstance } from "ky"
import type { Clock } from "@/features/shared"
import type { HomeDataSource, RecentTicket } from "../types/today"

// Today's sales on this device, from its local orders and outbox (features/sync).
export interface LocalTicketReader {
  listToday(): Promise<RecentTicket[]>
}

interface ApiHomeDataSourceDependencies {
  api: KyInstance
  clock: Clock
  localTickets: LocalTicketReader
}

// The day summary comes from the reports API (#16); the tickets from this device.
export function createApiHomeDataSource({
  api,
  clock,
  localTickets,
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
    listLocalTickets: () => localTickets.listToday(),
  }
}
