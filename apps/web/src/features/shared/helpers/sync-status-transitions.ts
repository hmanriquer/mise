import {
  SYNC_DISPLAY,
  SYNC_PHASE,
  type SyncDisplay,
  type SyncQueue,
  type SyncStatus,
} from "../types/sync-status"

const EMPTY_QUEUE = 0

export const INITIAL_SYNC_STATUS: SyncStatus = {
  phase: SYNC_PHASE.idle,
  queuedCount: EMPTY_QUEUE,
  attention: [],
}

export function queuedCountOf(status: SyncStatus): number {
  return status.queuedCount
}

// A revoked device stays revoked until the app starts again; nothing it does can sync.
function isStopped(status: SyncStatus): boolean {
  return status.phase === SYNC_PHASE.deviceRevoked
}

function withPhase(status: SyncStatus, phase: SyncStatus["phase"]): SyncStatus {
  return isStopped(status) ? status : { ...status, phase }
}

export function wentOffline(status: SyncStatus): SyncStatus {
  return withPhase(status, SYNC_PHASE.offline)
}

export function wentOnline(status: SyncStatus): SyncStatus {
  return status.phase === SYNC_PHASE.offline ? { ...status, phase: SYNC_PHASE.idle } : status
}

export function queueChanged(status: SyncStatus, queue: SyncQueue): SyncStatus {
  return { ...status, ...queue }
}

export function syncStarted(status: SyncStatus): SyncStatus {
  return withPhase(status, SYNC_PHASE.syncing)
}

// Going offline mid-sync wins: the chip must not claim a connection the device lost.
export function syncSettled(status: SyncStatus, queue: SyncQueue): SyncStatus {
  const settled = queueChanged(status, queue)
  return status.phase === SYNC_PHASE.syncing ? { ...settled, phase: SYNC_PHASE.idle } : settled
}

export function syncFailed(status: SyncStatus): SyncStatus {
  return status.phase === SYNC_PHASE.offline ? status : withPhase(status, SYNC_PHASE.retrying)
}

export function sessionExpired(status: SyncStatus): SyncStatus {
  return withPhase(status, SYNC_PHASE.sessionExpired)
}

export function sessionResumed(status: SyncStatus): SyncStatus {
  return status.phase === SYNC_PHASE.sessionExpired ? { ...status, phase: SYNC_PHASE.idle } : status
}

export function deviceRevoked(status: SyncStatus): SyncStatus {
  return { ...status, phase: SYNC_PHASE.deviceRevoked }
}

// Revoked, then offline, then anything needing the owner, then the queue.
export function toSyncDisplay(status: SyncStatus): SyncDisplay {
  if (status.phase === SYNC_PHASE.deviceRevoked) {
    return SYNC_DISPLAY.deviceRevoked
  }
  if (status.phase === SYNC_PHASE.offline) {
    return SYNC_DISPLAY.offline
  }
  if (status.attention.length > EMPTY_QUEUE) {
    return SYNC_DISPLAY.attention
  }
  return status.queuedCount > EMPTY_QUEUE ? SYNC_DISPLAY.pending : SYNC_DISPLAY.synced
}
