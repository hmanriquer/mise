import { createUuidV7, SYNC_REJECTION_REASON, SYNC_RESULT } from "@workspace/contracts"
import { describe, expect, it } from "vitest"
import { fixedClock } from "@/test/fakes"
import { createOutbox } from "../../helpers/create-outbox"
import { LOCAL_ORDER_SYNC_STATE } from "../../types/local-order"
import type { DeviceStateStore, LocalOrderStore, OutboxStore } from "../../types/stores"
import {
  buildExpenseDraft,
  buildOrderDraft,
  DEVICE,
  FRIDAY,
  FRIDAY_EVENING,
  sequentialIds,
} from "./sync-fixtures"

export interface OfflineStores {
  outbox: OutboxStore
  deviceState: DeviceStateStore
  localOrders: LocalOrderStore
}

const REJECTED = { result: SYNC_RESULT.rejected, reason: SYNC_REJECTION_REASON.unknownVariant }
const LATER_MS = 1_000

// Every OutboxStore / DeviceStateStore / LocalOrderStore implementation must pass these.
export function describeOfflineStoresContract(name: string, create: () => OfflineStores) {
  async function registeredStores() {
    const stores = create()
    await stores.deviceState.saveDevice(DEVICE)
    const outbox = createOutbox({
      store: stores.outbox,
      device: stores.deviceState,
      clock: fixedClock(FRIDAY_EVENING),
      ids: sequentialIds(),
      onEnqueued: () => undefined,
    })
    return { ...stores, enqueue: outbox }
  }

  describe(`${name}: offline stores contract`, () => {
    it("keeps orders, their local records and folios in write order", async () => {
      const { outbox, localOrders, deviceState, enqueue } = await registeredStores()

      const first = await enqueue.enqueueOrder(buildOrderDraft())
      const second = await enqueue.enqueueOrder(buildOrderDraft())

      expect((await outbox.list()).map((entry) => entry.folio)).toEqual(["A-001", "A-002"])
      expect(await deviceState.readFolioCounter()).toEqual({ businessDate: FRIDAY, lastSeq: 2 })
      const orders = await localOrders.listForBusinessDate(FRIDAY)
      expect(orders.map((order) => order.id).sort()).toEqual([first.event.id, second.event.id])
      expect(orders.every((order) => order.sync.state === LOCAL_ORDER_SYNC_STATE.pending)).toBe(
        true,
      )
    })

    it("writes nothing when the folio counter moved since it was read", async () => {
      const { outbox, deviceState, enqueue } = await registeredStores()
      const first = await enqueue.enqueueOrder(buildOrderDraft())
      const event = { ...first.event, id: createUuidV7(FRIDAY_EVENING + LATER_MS) }
      const sync = { state: LOCAL_ORDER_SYNC_STATE.pending }

      const committed = await outbox.addOrder({
        entry: { id: event.id, event, folio: first.folio, attention: null },
        order: {
          id: event.id,
          businessDate: FRIDAY,
          folio: first.folio,
          order: event,
          sync,
          voidedAt: null,
          voidReason: null,
        },
        expectedCounter: { businessDate: FRIDAY, lastSeq: 0 },
        nextCounter: { businessDate: FRIDAY, lastSeq: 1 },
      })

      expect(committed).toBe(false)
      expect(await outbox.list()).toHaveLength(1)
      expect(await deviceState.readFolioCounter()).toEqual({ businessDate: FRIDAY, lastSeq: 1 })
    })

    it("settles accepted entries away and keeps rejected ones marked", async () => {
      const { outbox, localOrders, enqueue } = await registeredStores()
      const accepted = await enqueue.enqueueOrder(buildOrderDraft())
      const rejected = await enqueue.enqueueOrder(buildOrderDraft())
      const expense = await enqueue.enqueueExpense(buildExpenseDraft())

      await outbox.settle({
        removedIds: [accepted.event.id, expense.id],
        attention: [{ id: rejected.event.id, attention: REJECTED }],
      })

      expect(await outbox.list()).toEqual([
        expect.objectContaining({ id: rejected.event.id, attention: REJECTED }),
      ])
      const syncById = new Map(
        (await localOrders.listForBusinessDate(FRIDAY)).map((order) => [order.id, order.sync]),
      )
      expect(syncById.get(accepted.event.id)).toEqual({ state: LOCAL_ORDER_SYNC_STATE.synced })
      expect(syncById.get(rejected.event.id)).toEqual({
        state: LOCAL_ORDER_SYNC_STATE.attention,
        attention: REJECTED,
      })
    })

    it("marks the local order voided together with queuing the void", async () => {
      const { outbox, localOrders, enqueue } = await registeredStores()
      const { event } = await enqueue.enqueueOrder(buildOrderDraft())

      const voided = await enqueue.enqueueVoid({
        orderId: event.id,
        reason: "Cliente canceló",
        voidedAt: FRIDAY_EVENING,
      })

      expect((await outbox.list()).map((entry) => entry.id)).toEqual([event.id, voided.id])
      const [order] = await localOrders.listForBusinessDate(FRIDAY)
      expect(order).toMatchObject({ voidedAt: FRIDAY_EVENING, voidReason: "Cliente canceló" })
    })

    it("starts folios over for a new device and raises the counter to the server's", async () => {
      const { deviceState } = await registeredStores()

      await deviceState.raiseFolioCounter(FRIDAY, 41)
      await deviceState.raiseFolioCounter(FRIDAY, 7)
      expect(await deviceState.readFolioCounter()).toEqual({ businessDate: FRIDAY, lastSeq: 41 })

      await deviceState.saveDevice({ ...DEVICE, id: "device-b", code: "B" })
      expect(await deviceState.readFolioCounter()).toBeNull()
      expect(await deviceState.readDevice()).toEqual({ ...DEVICE, id: "device-b", code: "B" })
    })

    it("renames the device without starting its folios over", async () => {
      const { deviceState } = await registeredStores()
      await deviceState.raiseFolioCounter(FRIDAY, 41)

      expect(await deviceState.relabelDevice("Caja")).toEqual({ ...DEVICE, label: "Caja" })

      expect(await deviceState.readDevice()).toEqual({ ...DEVICE, label: "Caja" })
      expect(await deviceState.readFolioCounter()).toEqual({ businessDate: FRIDAY, lastSeq: 41 })
    })

    it("renames nothing on a device that never registered", async () => {
      expect(await create().deviceState.relabelDevice("Caja")).toBeNull()
    })
  })
}
