import { SYNC_BATCH_SIZE, SYNC_EVENT_TYPE, type SyncEvent } from "@workspace/contracts"
import { SYNC_MAX_LINES_PER_REQUEST } from "../constants/sync-settings"
import type { OutboxEntry } from "../types/outbox-entry"

const NO_LINES = 0
const EMPTY_BATCH = 0

function linesOf(event: SyncEvent): number {
  return event.type === SYNC_EVENT_TYPE.orderCreated ? event.items.length : NO_LINES
}

export function isWaiting(entry: OutboxEntry): boolean {
  return entry.attention === null
}

// The oldest waiting entries that fit one POST /sync: at most SYNC_BATCH_SIZE events (the
// server answers 413 above it) and SYNC_MAX_LINES_PER_REQUEST order lines. The first entry
// always goes, so a big order can never block the queue.
export function selectSyncBatch(entries: readonly OutboxEntry[]): OutboxEntry[] {
  const batch: OutboxEntry[] = []
  let lines = NO_LINES
  for (const entry of entries.filter(isWaiting)) {
    const entryLines = linesOf(entry.event)
    const fits = batch.length === EMPTY_BATCH || lines + entryLines <= SYNC_MAX_LINES_PER_REQUEST
    if (batch.length === SYNC_BATCH_SIZE || !fits) {
      break
    }
    batch.push(entry)
    lines += entryLines
  }
  return batch
}
