// The `business_profile` fields the tickets use, from GET /settings/profile. A device that never
// fetched it prints with DEFAULT_TICKET_PROFILE, which matches the seed.
export interface TicketProfile {
  name: string
  tagline: string | null
  ticketHeader: string | null
  ticketFooter: string | null
  // Counter sales only: a DiDi Food sale never prints a customer ticket.
  printCustomerTicket: boolean
}

export type LoadTicketProfile = () => Promise<TicketProfile>
