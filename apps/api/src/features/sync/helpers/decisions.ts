import { type OrderFlag, SYNC_RESULT, type SyncRejectionReason } from "@workspace/contracts"
import type { EventDecision } from "../types/event-decision"

export function accepted(flags: OrderFlag[] = []): EventDecision {
  return { result: SYNC_RESULT.accepted, flags }
}

export function rejected(reason: SyncRejectionReason): EventDecision {
  return { result: SYNC_RESULT.rejected, reason }
}

// An id seen before: the same payload is a retry, a different one is a conflict.
export function compareWithStored(storedHash: string, incomingHash: string): EventDecision {
  return storedHash === incomingHash
    ? { result: SYNC_RESULT.duplicate }
    : { result: SYNC_RESULT.conflict }
}
