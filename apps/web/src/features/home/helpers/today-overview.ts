import type { RecentTicket, TodaySummary } from "../types/today"

const NO_ORDERS = 0
const LATEST_TICKETS_LIMIT = 10

export const EMPTY_DAY_SUMMARY: TodaySummary = {
  salesCents: 0,
  orderCount: 0,
  averageTicketCents: 0,
}

// The server's summary has every synced sale; queued sales exist only on this device until
// they sync, so they are added on top. Synced local tickets are already in the summary.
export function combineTodayTotals(summary: TodaySummary, tickets: RecentTicket[]): TodaySummary {
  const queued = tickets.filter((ticket) => ticket.queued)
  const salesCents = queued.reduce((total, ticket) => total + ticket.totalCents, summary.salesCents)
  const orderCount = summary.orderCount + queued.length
  return {
    salesCents,
    orderCount,
    averageTicketCents: orderCount === NO_ORDERS ? 0 : Math.round(salesCents / orderCount),
  }
}

export function latestTickets(tickets: RecentTicket[]): RecentTicket[] {
  return [...tickets]
    .sort((first, second) => second.soldAt - first.soldAt)
    .slice(0, LATEST_TICKETS_LIMIT)
}
