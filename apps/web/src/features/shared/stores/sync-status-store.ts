import { createStore } from "zustand/vanilla"
import {
  INITIAL_SYNC_STATUS,
  queueChanged,
  wentOffline,
  wentOnline,
} from "../helpers/sync-status-transitions"
import type { SyncStatus } from "../types/sync-status"

export interface SyncStatusState {
  status: SyncStatus
  wentOffline: () => void
  wentOnline: () => void
  queueChanged: (queuedCount: number) => void
}

export function createSyncStatusStore(initial: SyncStatus = INITIAL_SYNC_STATUS) {
  return createStore<SyncStatusState>()((set) => ({
    status: initial,
    wentOffline: () => set(({ status }) => ({ status: wentOffline(status) })),
    wentOnline: () => set(({ status }) => ({ status: wentOnline(status) })),
    queueChanged: (queuedCount) =>
      set(({ status }) => ({ status: queueChanged(status, queuedCount) })),
  }))
}

export type SyncStatusStore = ReturnType<typeof createSyncStatusStore>
