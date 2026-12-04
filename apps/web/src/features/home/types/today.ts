import { centsSchema, channelSchema, paymentMethodSchema } from "@workspace/contracts"
import { z } from "zod"

export const todaySummarySchema = z.object({
  salesCents: centsSchema,
  orderCount: z.number().int().nonnegative(),
  averageTicketCents: centsSchema,
})

export type TodaySummary = z.infer<typeof todaySummarySchema>

export const recentTicketSchema = z.object({
  id: z.string(),
  folio: z.string(),
  channel: channelSchema,
  paymentMethod: paymentMethodSchema,
  itemsSummary: z.string(),
  totalCents: centsSchema,
  soldAt: z.number().int(),
  // Still in this device's outbox, so not yet in the server's summary.
  queued: z.boolean(),
})

export type RecentTicket = z.infer<typeof recentTicketSchema>

// Inicio's data port. The day summary comes from GET /api/v1/reports/summary?period=day (#16)
// and the tickets from this device's local orders and outbox (#9).
export interface HomeDataSource {
  fetchDaySummary(): Promise<TodaySummary>
  listLocalTickets(): Promise<RecentTicket[]>
}
