import { SYNC_RESULT, type SyncEventResult } from "@workspace/contracts"
import type { OutboxEntry } from "../types/outbox-entry"
import type { SyncSettlement } from "../types/stores"

// Turns the server's per-event answers into outbox changes. Only `accepted` and `duplicate`
// remove an entry; an id the server did not answer stays waiting for the next attempt.
export function settleSyncResults(
  batch: readonly OutboxEntry[],
  results: readonly SyncEventResult[],
): SyncSettlement {
  const sentIds = new Set(batch.map((entry) => entry.id))
  const settlement: SyncSettlement = { removedIds: [], attention: [] }
  for (const { id, result, reason } of results) {
    if (!sentIds.has(id)) {
      continue
    }
    if (result === SYNC_RESULT.accepted || result === SYNC_RESULT.duplicate) {
      settlement.removedIds.push(id)
      continue
    }
    settlement.attention.push({ id, attention: { result, reason: reason ?? null } })
  }
  return settlement
}

const NOTHING_SETTLED = 0

// A delivered batch that settled nothing would be sent again forever, so it counts as a failure.
export function settlesAnything(settlement: SyncSettlement): boolean {
  return settlement.removedIds.length + settlement.attention.length > NOTHING_SETTLED
}
