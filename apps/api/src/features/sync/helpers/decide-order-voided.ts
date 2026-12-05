import { type OrderVoidedEvent, SYNC_REJECTION_REASON, SYNC_RESULT } from "@workspace/contracts"
import type { EventDecision } from "../types/event-decision"
import type { SyncState } from "../types/sync-state"
import { accepted, compareWithStored, rejected } from "./decisions"

type VoidState = Pick<SyncState, "devices" | "orders" | "voidHashes">

export function decideOrderVoided(event: OrderVoidedEvent, state: VoidState): EventDecision {
  const storedHash = state.voidHashes.get(event.id)
  if (storedHash !== undefined) {
    return compareWithStored(storedHash, event.payloadHash)
  }
  if (!state.devices.has(event.deviceId)) {
    return rejected(SYNC_REJECTION_REASON.unknownDevice)
  }
  const target = state.orders.get(event.orderId)
  if (!target) {
    return rejected(SYNC_REJECTION_REASON.orderNotFound)
  }
  // An order is voided once; a second void from any device changes nothing.
  if (target.voided) {
    return { result: SYNC_RESULT.duplicate }
  }
  return accepted()
}
