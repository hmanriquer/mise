import { createStore } from "zustand/vanilla"
import {
  deviceRevoked,
  INITIAL_SYNC_STATUS,
  queueChanged,
  sessionExpired,
  sessionResumed,
  syncFailed,
  syncSettled,
  syncStarted,
  wentOffline,
  wentOnline,
} from "../helpers/sync-status-transitions"
import type { SyncQueue, SyncStatus } from "../types/sync-status"

// Driven by the network (DeviceStatusProvider) and by the sync engine (features/sync).
export interface SyncStatusState {
  status: SyncStatus
  wentOffline: () => void
  wentOnline: () => void
  queueChanged: (queue: SyncQueue) => void
  syncStarted: () => void
  syncSettled: (queue: SyncQueue) => void
  syncFailed: () => void
  sessionExpired: () => void
  sessionResumed: () => void
  deviceRevoked: () => void
}

export function createSyncStatusStore(initial: SyncStatus = INITIAL_SYNC_STATUS) {
  return createStore<SyncStatusState>()((set) => {
    const apply = (transition: (status: SyncStatus) => SyncStatus) =>
      set(({ status }) => ({ status: transition(status) }))
    return {
      status: initial,
      wentOffline: () => apply(wentOffline),
      wentOnline: () => apply(wentOnline),
      queueChanged: (queue) => apply((status) => queueChanged(status, queue)),
      syncStarted: () => apply(syncStarted),
      syncSettled: (queue) => apply((status) => syncSettled(status, queue)),
      syncFailed: () => apply(syncFailed),
      sessionExpired: () => apply(sessionExpired),
      sessionResumed: () => apply(sessionResumed),
      deviceRevoked: () => apply(deviceRevoked),
    }
  })
}

export type SyncStatusStore = ReturnType<typeof createSyncStatusStore>
