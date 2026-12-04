import type { SyncAttentionItem, SyncQueue } from "@/features/shared"
import type { OutboxEntry } from "../types/outbox-entry"
import { isWaiting } from "./select-sync-batch"

function toAttentionItem(entry: OutboxEntry): SyncAttentionItem[] {
  if (entry.attention === null) {
    return []
  }
  return [
    {
      id: entry.id,
      eventType: entry.event.type,
      folio: entry.folio,
      result: entry.attention.result,
      reason: entry.attention.reason,
    },
  ]
}

// What the sync chip needs to know about the outbox.
export function toSyncQueue(entries: readonly OutboxEntry[]): SyncQueue {
  return {
    queuedCount: entries.filter(isWaiting).length,
    attention: entries.flatMap(toAttentionItem),
  }
}
