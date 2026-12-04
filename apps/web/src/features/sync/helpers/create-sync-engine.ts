import { type NetworkStatusSource, SYNC_PHASE, type SyncStatusStore } from "@/features/shared"
import { SYNC_INTERVAL_MS } from "../constants/sync-settings"
import { SYNC_SEND_OUTCOME, type SyncGateway } from "../types/gateways"
import type { OutboxEntry } from "../types/outbox-entry"
import type { OutboxStore } from "../types/stores"
import type { FocusSource, Scheduler, Unsubscribe } from "../types/triggers"
import { backoffDelayMs, type RandomSource } from "./backoff"
import { selectSyncBatch } from "./select-sync-batch"
import { settleSyncResults, settlesAnything } from "./settle-sync-results"
import { toSyncQueue } from "./to-sync-queue"

const EMPTY_BATCH = 0
const NO_FAILURES = 0

export interface SyncEngineDependencies {
  outbox: Pick<OutboxStore, "list" | "settle">
  gateway: SyncGateway
  status: SyncStatusStore
  network: NetworkStatusSource
  focus: FocusSource
  scheduler: Scheduler
  random: RandomSource
  // After a batch settles: what shows local data (Inicio) must refresh.
  onSettled: () => void
}

// Sends the outbox oldest first, one request at a time. Phases live in the shared sync status
// store, whose transitions are pure; this only decides when to call them.
export function createSyncEngine(deps: SyncEngineDependencies) {
  const status = () => deps.status.getState()
  let running: Promise<void> | null = null
  let rerunRequested = false
  let consecutiveFailures = NO_FAILURES
  let cancelRetry: Unsubscribe | null = null

  function isPaused(): boolean {
    const { phase } = status().status
    return phase === SYNC_PHASE.sessionExpired || phase === SYNC_PHASE.deviceRevoked
  }

  function canSend(): boolean {
    return deps.network.isOnline() && !isPaused()
  }

  function clearRetry(): void {
    cancelRetry?.()
    cancelRetry = null
  }

  function scheduleRetry(): void {
    consecutiveFailures += 1
    clearRetry()
    cancelRetry = deps.scheduler.after(backoffDelayMs(consecutiveFailures, deps.random), () => {
      cancelRetry = null
      void syncNow()
    })
    status().syncFailed()
  }

  // True when the batch settled, so the loop may go on with the next one.
  async function sendBatch(batch: OutboxEntry[]): Promise<boolean> {
    const sent = await deps.gateway.send(batch.map((entry) => entry.event))
    if (sent.outcome === SYNC_SEND_OUTCOME.sessionExpired) {
      status().sessionExpired()
      return false
    }
    if (sent.outcome === SYNC_SEND_OUTCOME.deviceRevoked) {
      status().deviceRevoked()
      return false
    }
    const settlement =
      sent.outcome === SYNC_SEND_OUTCOME.delivered ? settleSyncResults(batch, sent.results) : null
    if (settlement === null || !settlesAnything(settlement)) {
      scheduleRetry()
      return false
    }
    await deps.outbox.settle(settlement)
    deps.onSettled()
    return true
  }

  // True when the outbox ran out of waiting entries.
  async function drain(): Promise<boolean> {
    let entries = await deps.outbox.list()
    status().queueChanged(toSyncQueue(entries))
    if (!canSend() || selectSyncBatch(entries).length === EMPTY_BATCH) {
      return false
    }
    status().syncStarted()
    let batch = selectSyncBatch(entries)
    while (batch.length > EMPTY_BATCH) {
      if (!(await sendBatch(batch))) {
        return false
      }
      entries = await deps.outbox.list()
      status().queueChanged(toSyncQueue(entries))
      batch = canSend() ? selectSyncBatch(entries) : []
    }
    consecutiveFailures = NO_FAILURES
    clearRetry()
    status().syncSettled(toSyncQueue(entries))
    return true
  }

  async function drainWhileRequested(): Promise<void> {
    do {
      rerunRequested = false
    } while ((await drain()) && rerunRequested)
  }

  // Only one sync at a time; a call during one makes it look again once it finishes.
  function syncNow(): Promise<void> {
    if (running !== null) {
      rerunRequested = true
      return running
    }
    running = drainWhileRequested()
      .catch(scheduleRetry)
      .finally(() => {
        running = null
      })
    return running
  }

  function syncAfterReconnect(online: boolean): void {
    if (online) {
      clearRetry()
      void syncNow()
    }
  }

  // App start: resumes a sync paused by an expired session (the owner just signed in again).
  function start(): Unsubscribe {
    status().sessionResumed()
    void syncNow()
    const stops = [
      deps.network.subscribe(syncAfterReconnect),
      deps.focus.subscribe(() => void syncNow()),
      // The interval never jumps a pending backoff.
      deps.scheduler.every(SYNC_INTERVAL_MS, () => {
        if (cancelRetry === null) void syncNow()
      }),
    ]
    return () => {
      for (const stop of stops) stop()
      clearRetry()
    }
  }

  return { start, syncNow }
}

export type SyncEngine = ReturnType<typeof createSyncEngine>
