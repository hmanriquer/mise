import {
  expenseCreatedEventSchema,
  formatFolio,
  type OrderCreatedEvent,
  orderCreatedEventSchema,
  orderVoidedEventSchema,
  SYNC_EVENT_TYPE,
  type SyncEvent,
  sealSyncEvent,
  toBusinessDate,
} from "@workspace/contracts"
import type { Clock } from "@/features/shared"
import { FOLIO_ALLOCATION_ATTEMPTS } from "../constants/sync-settings"
import type { DeviceRecord } from "../types/device-state"
import type {
  EnqueuedOrder,
  ExpenseDraft,
  IdGenerator,
  OrderDraft,
  VoidDraft,
} from "../types/drafts"
import { LOCAL_ORDER_SYNC_STATE, type LocalOrder } from "../types/local-order"
import type { OutboxEntry } from "../types/outbox-entry"
import type { DeviceStateStore, OutboxStore } from "../types/stores"
import { nextFolioCounter } from "./folio-counter"

export class DeviceNotRegisteredError extends Error {
  constructor() {
    super("This device has no registered code yet, so it cannot record events")
  }
}

export class FolioAllocationError extends Error {
  constructor() {
    super("Another tab kept taking the next folio; the order was not recorded")
  }
}

export interface OutboxDependencies {
  store: OutboxStore
  device: DeviceStateStore
  clock: Clock
  ids: IdGenerator
  // After every enqueue: start a sync and refresh what shows local data.
  onEnqueued: () => void
}

function waitingEntry(event: SyncEvent, folio: string | null): OutboxEntry {
  return { id: event.id, event, folio, attention: null }
}

function pendingLocalOrder(event: OrderCreatedEvent, folio: string): LocalOrder {
  const sync = { state: LOCAL_ORDER_SYNC_STATE.pending }
  return {
    id: event.id,
    businessDate: event.businessDate,
    folio,
    order: event,
    sync,
    voidedAt: null,
    voidReason: null,
  }
}

// Every checkout writes here first, online or not; the sync engine sends it later.
export function createOutbox({ store, device, clock, ids, onEnqueued }: OutboxDependencies) {
  async function registeredDevice(): Promise<DeviceRecord> {
    const record = await device.readDevice()
    if (record === null) {
      throw new DeviceNotRegisteredError()
    }
    return record
  }

  async function tryCommitOrder(
    record: DeviceRecord,
    draft: OrderDraft,
  ): Promise<EnqueuedOrder | null> {
    const expectedCounter = await device.readFolioCounter()
    const nextCounter = nextFolioCounter(expectedCounter, toBusinessDate(draft.soldAt))
    const event = await sealSyncEvent(orderCreatedEventSchema, {
      ...draft,
      type: SYNC_EVENT_TYPE.orderCreated,
      id: ids.next(clock.now()),
      deviceId: record.id,
      folioSeq: nextCounter.lastSeq,
      businessDate: nextCounter.businessDate,
    })
    const folio = formatFolio(record.code, event.folioSeq)
    const committed = await store.addOrder({
      entry: waitingEntry(event, folio),
      order: pendingLocalOrder(event, folio),
      expectedCounter,
      nextCounter,
    })
    return committed ? { event, folio } : null
  }

  return {
    async enqueueOrder(draft: OrderDraft): Promise<EnqueuedOrder> {
      const record = await registeredDevice()
      for (let attempt = 0; attempt < FOLIO_ALLOCATION_ATTEMPTS; attempt += 1) {
        const enqueued = await tryCommitOrder(record, draft)
        if (enqueued !== null) {
          onEnqueued()
          return enqueued
        }
      }
      throw new FolioAllocationError()
    },

    async enqueueVoid(draft: VoidDraft) {
      const record = await registeredDevice()
      const event = await sealSyncEvent(orderVoidedEventSchema, {
        ...draft,
        type: SYNC_EVENT_TYPE.orderVoided,
        id: ids.next(clock.now()),
        deviceId: record.id,
      })
      await store.addVoid(waitingEntry(event, null))
      onEnqueued()
      return event
    },

    async enqueueExpense(draft: ExpenseDraft) {
      const record = await registeredDevice()
      const event = await sealSyncEvent(expenseCreatedEventSchema, {
        ...draft,
        type: SYNC_EVENT_TYPE.expenseCreated,
        id: ids.next(clock.now()),
        deviceId: record.id,
        businessDate: toBusinessDate(draft.spentAt),
      })
      await store.addExpense(waitingEntry(event, null))
      onEnqueued()
      return event
    },
  }
}

export type Outbox = ReturnType<typeof createOutbox>
