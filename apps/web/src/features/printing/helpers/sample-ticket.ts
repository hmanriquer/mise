import { SAMPLE_TICKET_ORDER } from "../constants/sample-ticket"
import { TICKET_KIND, type TicketDocument, type TicketKind } from "../types/ticket-document"
import type { TicketProfile } from "../types/ticket-profile"
import { buildCustomerTicket } from "./build-customer-ticket"
import { buildKitchenTicket } from "./build-kitchen-ticket"
import { toHtml58mm } from "./to-html-58mm"

// The sample sale as one ticket, through the same builders as a real order.
export function buildSampleTicket(kind: TicketKind, profile: TicketProfile): TicketDocument {
  return kind === TICKET_KIND.customer
    ? buildCustomerTicket(SAMPLE_TICKET_ORDER, profile)
    : buildKitchenTicket(SAMPLE_TICKET_ORDER)
}

// What the Windows PC would send to the printer for the sample sale, for the 58 mm preview.
export function sampleTicketHtml(kind: TicketKind, profile: TicketProfile): string {
  return toHtml58mm(buildSampleTicket(kind, profile))
}
