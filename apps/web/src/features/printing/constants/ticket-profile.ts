import { SHARED_COPY } from "@/features/shared"
import type { TicketProfile } from "../types/ticket-profile"

// The seeded business_profile row, used until the settings API (#19) serves the real one.
export const DEFAULT_TICKET_PROFILE: TicketProfile = {
  name: SHARED_COPY.businessName,
  tagline: SHARED_COPY.tagline,
  ticketHeader: null,
  ticketFooter: null,
  printCustomerTicket: true,
}
