import { SYNC_PHASE, type SyncStatus } from "../types/sync-status"

const EMPTY_QUEUE = 0

export const INITIAL_SYNC_STATUS: SyncStatus = { phase: SYNC_PHASE.synced }

export function queuedCountOf(status: SyncStatus): number {
  return status.phase === SYNC_PHASE.synced ? EMPTY_QUEUE : status.queuedCount
}

function onlineWith(queuedCount: number): SyncStatus {
  return queuedCount === EMPTY_QUEUE
    ? { phase: SYNC_PHASE.synced }
    : { phase: SYNC_PHASE.pending, queuedCount }
}

export function wentOffline(status: SyncStatus): SyncStatus {
  return { phase: SYNC_PHASE.offline, queuedCount: queuedCountOf(status) }
}

export function wentOnline(status: SyncStatus): SyncStatus {
  return onlineWith(queuedCountOf(status))
}

export function queueChanged(status: SyncStatus, queuedCount: number): SyncStatus {
  if (status.phase === SYNC_PHASE.offline) {
    return { phase: SYNC_PHASE.offline, queuedCount }
  }
  return onlineWith(queuedCount)
}
