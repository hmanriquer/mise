import { CHANNEL, type OrderCreatedEvent, PAYMENT_METHOD } from "@workspace/contracts"
import { middayOn } from "../../../shared/__tests__/support/business-time"
import type { OwnerClient } from "../../../shared/__tests__/support/owner-client"
import { orderEvent, voidEvent } from "../../../shared/__tests__/support/sync-events"
import { syncResults } from "../../../shared/__tests__/support/sync-session"

export const HISTORY_RANGE = { from: "2026-11-17", to: "2026-11-18" }
export const VOID_REASON = "El cliente se fue"
const NOT_CASH = { cashReceivedCents: null, changeCents: null }

// Synced through POST /sync, as every real order is:
//   Mon 17 12:00  counter cash      (A-1)
//   Tue 18 12:00  counter terminal  (A-1)
//   Tue 18 12:30  DiDi Food, Folio DiDi "DD-881", customer and note  (A-2)
//   Tue 18 13:00  counter cash, voided  (A-3)
//   Sat 31 Oct and Mon 30 Nov: one counter cash order each, outside the range.
export async function syncOrderHistory(client: OwnerClient, deviceId: string) {
  const at = (folioSeq: number, soldAt: number, overrides: Partial<OrderCreatedEvent> = {}) =>
    orderEvent({ deviceId, folioSeq }, { soldAt, ...overrides })
  const cash17 = await at(1, middayOn("2026-11-17"))
  const terminal18 = await at(1, middayOn("2026-11-18"), {
    paymentMethod: PAYMENT_METHOD.cardTerminal,
    ...NOT_CASH,
  })
  const didi18 = await at(2, middayOn("2026-11-18", 30), {
    channel: CHANNEL.didiFood,
    paymentMethod: PAYMENT_METHOD.didiFood,
    ...NOT_CASH,
    externalRef: "DD-881",
    customerName: "Mariana",
    note: "Sin cebolla",
  })
  const voided18 = await at(3, middayOn("2026-11-18", 60))
  const before = await at(1, middayOn("2026-10-31"))
  const after = await at(1, middayOn("2026-11-30"))
  const orderVoid = await voidEvent(
    { deviceId, orderId: voided18.id },
    { reason: VOID_REASON, voidedAt: middayOn("2026-11-18", 90) },
  )
  await syncResults(client, [cash17, terminal18, didi18, voided18, before, after, orderVoid])
  return { cash17, terminal18, didi18, voided18, orderVoid }
}
