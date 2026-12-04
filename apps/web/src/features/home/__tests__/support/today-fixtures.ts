import { CHANNEL, PAYMENT_METHOD } from "@workspace/contracts"
import type { HomeDataSource, RecentTicket, TodaySummary } from "../../types/today"

// The locked mocks' Friday 20 November 2026: 18 synced orders worth $2,480.00.
export const SYNCED_DAY: TodaySummary = {
  salesCents: 248_000,
  orderCount: 18,
  averageTicketCents: 13_778,
}

const EVENING = Date.parse("2026-11-21T03:00:00.000Z")
const MINUTE_MS = 60_000

export function buildTicket(overrides: Partial<RecentTicket> = {}): RecentTicket {
  return {
    id: crypto.randomUUID(),
    folio: "A-042",
    channel: CHANNEL.counter,
    paymentMethod: PAYMENT_METHOD.cash,
    itemsSummary: "Sencilla · Queso, Papas a la francesa",
    totalCents: 8_500,
    soldAt: EVENING + 14 * MINUTE_MS,
    queued: false,
    ...overrides,
  }
}

// A-043 to A-045 are still in the outbox: $60 + $110 + $85.
export function queuedEveningTickets(): RecentTicket[] {
  return [
    buildTicket({
      folio: "A-043",
      channel: CHANNEL.didiFood,
      paymentMethod: PAYMENT_METHOD.didiFood,
      itemsSummary: "Papas preparadas",
      totalCents: 6_000,
      soldAt: EVENING + 29 * MINUTE_MS,
      queued: true,
    }),
    buildTicket({
      folio: "A-045",
      totalCents: 8_500,
      soldAt: EVENING + 48 * MINUTE_MS,
      queued: true,
    }),
    buildTicket({
      folio: "A-044",
      paymentMethod: PAYMENT_METHOD.cardTerminal,
      itemsSummary: "Coreana · Queso, Refresco, Soda italiana",
      totalCents: 11_000,
      soldAt: EVENING + 36 * MINUTE_MS,
      queued: true,
    }),
  ]
}

export function dataSourceOf(summary: TodaySummary, tickets: RecentTicket[]): HomeDataSource {
  return {
    fetchDaySummary: async () => summary,
    listLocalTickets: async () => tickets,
  }
}
