import type {
  EnumValue,
  SYNC_RESULT,
  SyncEventType,
  SyncRejectionReason,
} from "@workspace/contracts"

// What the sync engine (features/sync) is doing right now.
export const SYNC_PHASE = {
  idle: "idle",
  syncing: "syncing",
  offline: "offline",
  // The last attempt failed; the next one waits for the backoff.
  retrying: "retrying",
  // The server answered 401: syncing waits until the owner signs in again.
  sessionExpired: "session_expired",
  // The server answered 403 device_revoked: the outbox is kept, nothing is sent.
  deviceRevoked: "device_revoked",
} as const

export type SyncPhase = EnumValue<typeof SYNC_PHASE>

export type AttentionResult = typeof SYNC_RESULT.conflict | typeof SYNC_RESULT.rejected

// An outbox entry the server answered `conflict` or `rejected` for; it stays on the device.
export interface SyncAttentionItem {
  id: string
  eventType: SyncEventType
  // The folio of an order ("A-045"); null for voids and expenses.
  folio: string | null
  result: AttentionResult
  // Only on `rejected`.
  reason: SyncRejectionReason | null
}

export interface SyncQueue {
  // Outbox entries still waiting to be sent.
  queuedCount: number
  attention: readonly SyncAttentionItem[]
}

export interface SyncStatus extends SyncQueue {
  phase: SyncPhase
}

// What the sync chip shows, derived from the status.
export const SYNC_DISPLAY = {
  synced: "synced",
  pending: "pending",
  offline: "offline",
  attention: "attention",
  deviceRevoked: "device_revoked",
} as const

export type SyncDisplay = EnumValue<typeof SYNC_DISPLAY>
