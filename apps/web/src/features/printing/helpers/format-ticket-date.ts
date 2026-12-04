import { BUSINESS_TIME_ZONE } from "@workspace/contracts"
import { formatClockTime } from "@/features/shared"

const TICKET_DATE_LOCALE = "es-MX"

const ticketDateFormatter = new Intl.DateTimeFormat(TICKET_DATE_LOCALE, {
  timeZone: BUSINESS_TIME_ZONE,
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
})

// "20/11/2026 21:14" in the business time zone, whatever the device's zone is.
export function formatTicketDateTime(epochMs: number): string {
  return `${ticketDateFormatter.format(epochMs)} ${formatClockTime(epochMs)}`
}
