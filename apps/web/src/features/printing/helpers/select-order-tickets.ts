import { CHANNEL, formatFolio, type OrderCreatedEvent } from "@workspace/contracts"
import type { TicketDocument } from "../types/ticket-document"
import type { TicketOptions, TicketOrder } from "../types/ticket-order"
import type { TicketProfile } from "../types/ticket-profile"
import { buildCustomerTicket } from "./build-customer-ticket"
import { buildKitchenTicket } from "./build-kitchen-ticket"

export function toTicketOrder(event: OrderCreatedEvent, deviceCode: string): TicketOrder {
  return { ...event, folio: formatFolio(deviceCode, event.folioSeq) }
}

function printsCustomerTicket(order: TicketOrder, profile: TicketProfile): boolean {
  // DiDi Food is a manual record: DiDi gives the customer its own receipt (Hamed, 2026-11-20).
  return order.channel === CHANNEL.counter && profile.printCustomerTicket
}

// The kitchen ticket always goes first so the kitchen can start while the customer waits.
export function selectOrderTickets(
  order: TicketOrder,
  profile: TicketProfile,
  options: TicketOptions = {},
): TicketDocument[] {
  const kitchen = buildKitchenTicket(order, options)
  if (!printsCustomerTicket(order, profile)) {
    return [kitchen]
  }
  return [kitchen, buildCustomerTicket(order, profile, options)]
}
