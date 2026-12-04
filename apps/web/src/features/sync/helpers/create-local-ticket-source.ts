import { toBusinessDate } from "@workspace/contracts"
import type { Clock } from "@/features/shared"
import type { LocalOrderStore } from "../types/stores"
import { type LocalTicket, toLocalTicket } from "./to-local-ticket"

export interface LocalTicketSource {
  listToday(): Promise<LocalTicket[]>
}

// Today's sales made on this device; voided ones count for nothing, so they are left out.
export function createLocalTicketSource({
  localOrders,
  clock,
}: {
  localOrders: LocalOrderStore
  clock: Clock
}): LocalTicketSource {
  return {
    async listToday() {
      const orders = await localOrders.listForBusinessDate(toBusinessDate(clock.now()))
      return orders.filter((order) => order.voidedAt === null).map(toLocalTicket)
    },
  }
}
