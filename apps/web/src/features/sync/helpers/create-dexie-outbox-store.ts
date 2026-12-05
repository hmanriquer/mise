import { SYNC_EVENT_TYPE } from "@workspace/contracts"
import { DEVICE_STATE_KEY } from "../constants/database"
import { folioCounterSchema } from "../types/device-state"
import { LOCAL_ORDER_SYNC_STATE, localOrderSchema } from "../types/local-order"
import { outboxEntrySchema } from "../types/outbox-entry"
import type { OutboxStore } from "../types/stores"
import { createDexieRecordStore } from "./create-dexie-record-store"
import { isSameFolioCounter } from "./folio-counter"
import type { MiseDatabase } from "./mise-database"

const READ_WRITE = "rw"
const PRIMARY_KEY = ":id"

export function createDexieOutboxStore(database: MiseDatabase): OutboxStore {
  const { dexie, outbox, localOrders, deviceState } = database
  const counter = createDexieRecordStore(
    deviceState,
    DEVICE_STATE_KEY.folioCounter,
    folioCounterSchema,
  )

  return {
    addOrder: ({ entry, order, expectedCounter, nextCounter }) =>
      dexie.transaction(READ_WRITE, [outbox, localOrders, deviceState], async () => {
        if (!isSameFolioCounter(await counter.read(), expectedCounter)) {
          return false
        }
        await counter.save(nextCounter)
        await outbox.add(outboxEntrySchema.parse(entry))
        await localOrders.add(localOrderSchema.parse(order))
        return true
      }),
    addVoid: (entry) =>
      dexie.transaction(READ_WRITE, [outbox, localOrders], async () => {
        const parsed = outboxEntrySchema.parse(entry)
        const { event } = parsed
        await outbox.add(parsed)
        if (event.type === SYNC_EVENT_TYPE.orderVoided) {
          await localOrders.update(event.orderId, {
            voidedAt: event.voidedAt,
            voidReason: event.reason,
          })
        }
      }),
    addExpense: async (entry) => {
      await outbox.add(outboxEntrySchema.parse(entry))
    },
    list: async () => (await outbox.toArray()).map((row) => outboxEntrySchema.parse(row)),
    settle: ({ removedIds, attention }) =>
      dexie.transaction(READ_WRITE, [outbox, localOrders], async () => {
        await outbox.bulkDelete(removedIds)
        await localOrders
          .where(PRIMARY_KEY)
          .anyOf(removedIds)
          .modify({ sync: { state: LOCAL_ORDER_SYNC_STATE.synced } })
        for (const mark of attention) {
          await outbox.update(mark.id, { attention: mark.attention })
          await localOrders.update(mark.id, {
            sync: { state: LOCAL_ORDER_SYNC_STATE.attention, attention: mark.attention },
          })
        }
      }),
  }
}
