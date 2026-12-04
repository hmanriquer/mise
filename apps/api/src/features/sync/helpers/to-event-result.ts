import { SYNC_RESULT, type SyncEventResult } from "@workspace/contracts"
import type { EventDecision } from "../types/event-decision"

export function toEventResult(id: string, decision: EventDecision): SyncEventResult {
  if (decision.result === SYNC_RESULT.rejected) {
    return { id, result: decision.result, reason: decision.reason }
  }
  if (decision.result === SYNC_RESULT.accepted && decision.flags.length > 0) {
    return { id, result: decision.result, flags: decision.flags }
  }
  return { id, result: decision.result }
}
