import {
  findOrderViolation,
  type OrderCreatedEvent,
  SYNC_REJECTION_REASON,
  type SyncRejectionReason,
} from "@workspace/contracts"
import type { EventDecision } from "../types/event-decision"
import type { SyncState } from "../types/sync-state"
import { accepted, compareWithStored, rejected } from "./decisions"
import { findOrderFlags } from "./find-order-flags"
import { folioKey } from "./folio-key"

type OrderState = Pick<SyncState, "devices" | "orders" | "orderIdsByFolio" | "pricesByVariant">

// Checks that need stored data; every one guards a constraint that would fail the batch.
function findStoredDataViolation(
  order: OrderCreatedEvent,
  state: OrderState,
): SyncRejectionReason | null {
  if (!state.devices.has(order.deviceId)) {
    return SYNC_REJECTION_REASON.unknownDevice
  }
  if (order.items.some((item) => !state.pricesByVariant.has(item.variantId))) {
    return SYNC_REJECTION_REASON.unknownVariant
  }
  if (state.orderIdsByFolio.has(folioKey(order))) {
    return SYNC_REJECTION_REASON.folioTaken
  }
  return null
}

export function decideOrderCreated(
  order: OrderCreatedEvent,
  state: OrderState,
  nowMs: number,
): EventDecision {
  const stored = state.orders.get(order.id)
  if (stored) {
    return compareWithStored(stored.payloadHash, order.payloadHash)
  }
  const violation = findOrderViolation(order) ?? findStoredDataViolation(order, state)
  if (violation) {
    return rejected(violation)
  }
  return accepted(findOrderFlags(order, state.pricesByVariant, nowMs))
}
