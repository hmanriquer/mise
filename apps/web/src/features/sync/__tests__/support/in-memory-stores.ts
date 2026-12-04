import { SYNC_EVENT_TYPE } from "@workspace/contracts"
import { isSameFolioCounter, reconcileFolioCounter } from "../../helpers/folio-counter"
import type { DeviceRecord, FolioCounter } from "../../types/device-state"
import { LOCAL_ORDER_SYNC_STATE, type LocalOrder } from "../../types/local-order"
import type { OutboxEntry } from "../../types/outbox-entry"
import type { DeviceStateStore, LocalOrderStore, OutboxStore } from "../../types/stores"

// The Dexie stores' behaviour in plain maps; the same contract tests run against both.
export function createInMemoryStores(device: DeviceRecord | null = null) {
  const outboxRows = new Map<string, OutboxEntry>()
  const orderRows = new Map<string, LocalOrder>()
  const state = { device, counter: null as FolioCounter | null }

  const outbox: OutboxStore = {
    async addOrder({ entry, order, expectedCounter, nextCounter }) {
      if (!isSameFolioCounter(state.counter, expectedCounter)) {
        return false
      }
      state.counter = nextCounter
      outboxRows.set(entry.id, entry)
      orderRows.set(order.id, order)
      return true
    },
    async addVoid(entry) {
      outboxRows.set(entry.id, entry)
      const { event } = entry
      if (event.type !== SYNC_EVENT_TYPE.orderVoided) {
        return
      }
      const order = orderRows.get(event.orderId)
      if (order) {
        orderRows.set(order.id, { ...order, voidedAt: event.voidedAt, voidReason: event.reason })
      }
    },
    async addExpense(entry) {
      outboxRows.set(entry.id, entry)
    },
    async list() {
      return [...outboxRows.values()].sort((first, second) => first.id.localeCompare(second.id))
    },
    async settle({ removedIds, attention }) {
      for (const id of removedIds) {
        outboxRows.delete(id)
        const order = orderRows.get(id)
        if (order) orderRows.set(id, { ...order, sync: { state: LOCAL_ORDER_SYNC_STATE.synced } })
      }
      for (const mark of attention) {
        const entry = outboxRows.get(mark.id)
        if (entry) outboxRows.set(mark.id, { ...entry, attention: mark.attention })
        const order = orderRows.get(mark.id)
        const sync = { state: LOCAL_ORDER_SYNC_STATE.attention, attention: mark.attention }
        if (order) orderRows.set(mark.id, { ...order, sync })
      }
    },
  }

  const deviceState: DeviceStateStore = {
    readDevice: async () => state.device,
    async saveDevice(record) {
      state.device = record
      state.counter = null
    },
    async relabelDevice(label) {
      state.device = state.device === null ? null : { ...state.device, label }
      return state.device
    },
    readFolioCounter: async () => state.counter,
    async raiseFolioCounter(businessDate, serverLastSeq) {
      state.counter = reconcileFolioCounter(state.counter, businessDate, serverLastSeq)
    },
  }

  const localOrders: LocalOrderStore = {
    listForBusinessDate: async (businessDate) =>
      [...orderRows.values()].filter((order) => order.businessDate === businessDate),
  }

  return { outbox, deviceState, localOrders }
}
