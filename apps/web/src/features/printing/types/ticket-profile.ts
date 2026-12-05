// The `business_profile` fields the tickets use. The settings API (#19) supplies it; until then
// the app prints with DEFAULT_TICKET_PROFILE, which matches the seed.
export interface TicketProfile {
  name: string
  tagline: string | null
  ticketHeader: string | null
  ticketFooter: string | null
  // Counter sales only: a DiDi Food sale never prints a customer ticket.
  printCustomerTicket: boolean
}

export type LoadTicketProfile = () => Promise<TicketProfile>
