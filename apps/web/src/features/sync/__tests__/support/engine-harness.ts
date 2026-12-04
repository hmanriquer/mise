import { SYNC_RESULT, type SyncEvent, type SyncEventResult } from "@workspace/contracts"
import { vi } from "vitest"
import { createDeviceStatusStores, type NetworkStatusSource } from "@/features/shared"
import { fixedClock } from "@/test/fakes"
import { timerScheduler } from "../../helpers/browser-triggers"
import { createOutbox } from "../../helpers/create-outbox"
import { createSyncEngine } from "../../helpers/create-sync-engine"
import { SYNC_SEND_OUTCOME, type SyncGateway, type SyncSendResult } from "../../types/gateways"
import { createInMemoryStores } from "./in-memory-stores"
import { buildOrderDraft, DEVICE, FRIDAY_EVENING, sequentialIds } from "./sync-fixtures"

// Random 0: every backoff waits exactly half its ceiling.
const LOWEST_JITTER = () => 0

export function controllableNetwork(initiallyOnline: boolean) {
  let online = initiallyOnline
  const listeners = new Set<(online: boolean) => void>()
  const network: NetworkStatusSource & { set(next: boolean): void } = {
    isOnline: () => online,
    subscribe(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    set(next) {
      online = next
      for (const listener of listeners) listener(next)
    },
  }
  return network
}

export function controllableFocus() {
  const listeners = new Set<() => void>()
  return {
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    focus() {
      for (const listener of listeners) listener()
    },
  }
}

export function delivered(results: SyncEventResult[]): SyncSendResult {
  return { outcome: SYNC_SEND_OUTCOME.delivered, results }
}

// A server that accepts everything it gets.
export function acceptAll(events: SyncEvent[]): SyncSendResult {
  return delivered(events.map(({ id }) => ({ id, result: SYNC_RESULT.accepted })))
}

export function createEngineHarness({ online = true }: { online?: boolean } = {}) {
  const stores = createInMemoryStores(DEVICE)
  const statusStores = createDeviceStatusStores()
  const network = controllableNetwork(online)
  const focus = controllableFocus()
  const send = vi.fn<SyncGateway["send"]>(async (events) => acceptAll(events))
  const onSettled = vi.fn()
  const engine = createSyncEngine({
    outbox: stores.outbox,
    gateway: { send },
    status: statusStores.sync,
    network,
    focus,
    scheduler: timerScheduler,
    random: LOWEST_JITTER,
    onSettled,
  })
  const outbox = createOutbox({
    store: stores.outbox,
    device: stores.deviceState,
    clock: fixedClock(FRIDAY_EVENING),
    ids: sequentialIds(),
    onEnqueued: () => undefined,
  })
  const enqueueOrders = async (count: number) => {
    for (let index = 0; index < count; index += 1) {
      await outbox.enqueueOrder(buildOrderDraft())
    }
  }
  const status = () => statusStores.sync.getState().status
  return { engine, send, network, focus, onSettled, stores, enqueueOrders, status }
}
