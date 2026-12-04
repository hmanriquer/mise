import {
  CHANNEL,
  computePayloadHash,
  isUuidV7,
  PAYMENT_METHOD,
  SYNC_EVENT_TYPE,
  syncEventSchema,
} from "@workspace/contracts"
import { describe, expect, it, vi } from "vitest"
import { fixedClock } from "@/test/fakes"
import { createLocalTicketSource } from "../helpers/create-local-ticket-source"
import {
  createOutbox,
  DeviceNotRegisteredError,
  FolioAllocationError,
} from "../helpers/create-outbox"
import type { DeviceRecord } from "../types/device-state"
import type { OutboxStore } from "../types/stores"
import { createInMemoryStores } from "./support/in-memory-stores"
import {
  buildExpenseDraft,
  buildItem,
  buildOrderDraft,
  DEVICE,
  FRIDAY,
  FRIDAY_EVENING,
  SATURDAY,
  sequentialIds,
} from "./support/sync-fixtures"

const AFTER_MIDNIGHT = Date.parse("2026-11-21T06:05:00.000Z")

function outboxFor(device: DeviceRecord | null = DEVICE, overrides: { store?: OutboxStore } = {}) {
  const stores = createInMemoryStores(device)
  const onEnqueued = vi.fn()
  const outbox = createOutbox({
    store: overrides.store ?? stores.outbox,
    device: stores.deviceState,
    clock: fixedClock(FRIDAY_EVENING),
    ids: sequentialIds(),
    onEnqueued,
  })
  return { outbox, onEnqueued, localOrders: stores.localOrders }
}

describe("outbox", () => {
  it("builds an OrderCreated the server hashes to the same payloadHash", async () => {
    const { outbox } = outboxFor()

    const { event, folio } = await outbox.enqueueOrder(buildOrderDraft())
    const parsedByServer = syncEventSchema.parse(JSON.parse(JSON.stringify(event)))

    expect(await computePayloadHash(parsedByServer)).toBe(event.payloadHash)
    expect(isUuidV7(event.id)).toBe(true)
    expect(event).toMatchObject({
      type: SYNC_EVENT_TYPE.orderCreated,
      deviceId: DEVICE.id,
      folioSeq: 1,
      businessDate: FRIDAY,
    })
    expect(folio).toBe("A-001")
  })

  it("takes the business date and its folio sequence from soldAt", async () => {
    const { outbox } = outboxFor()

    await outbox.enqueueOrder(buildOrderDraft())
    const friday = await outbox.enqueueOrder(buildOrderDraft())
    const saturday = await outbox.enqueueOrder(buildOrderDraft({ soldAt: AFTER_MIDNIGHT }))

    expect(friday.folio).toBe("A-002")
    expect(saturday.event.businessDate).toBe(SATURDAY)
    expect(saturday.folio).toBe("A-001")
  })

  it("queues voids and expenses for this device and announces every enqueue", async () => {
    const { outbox, onEnqueued, localOrders } = outboxFor()
    const { event } = await outbox.enqueueOrder(buildOrderDraft())

    const voided = await outbox.enqueueVoid({
      orderId: event.id,
      reason: "Cliente canceló",
      voidedAt: FRIDAY_EVENING,
    })
    const expense = await outbox.enqueueExpense(buildExpenseDraft())

    expect(voided).toMatchObject({ type: SYNC_EVENT_TYPE.orderVoided, deviceId: DEVICE.id })
    expect(expense).toMatchObject({ deviceId: DEVICE.id, businessDate: FRIDAY })
    expect(onEnqueued).toHaveBeenCalledTimes(3)
    expect(await localOrders.listForBusinessDate(FRIDAY)).toHaveLength(1)
  })

  it("refuses to record anything before the device is registered", async () => {
    const { outbox } = outboxFor(null)

    await expect(outbox.enqueueOrder(buildOrderDraft())).rejects.toThrow(DeviceNotRegisteredError)
  })

  it("takes a new folio when another tab used the one it read", async () => {
    const stores = createInMemoryStores(DEVICE)
    const addOrder = vi
      .fn<OutboxStore["addOrder"]>()
      .mockResolvedValueOnce(false)
      .mockImplementation(stores.outbox.addOrder)
    const { outbox } = outboxFor(DEVICE, { store: { ...stores.outbox, addOrder } })

    await expect(outbox.enqueueOrder(buildOrderDraft())).resolves.toMatchObject({ folio: "A-001" })
    expect(addOrder).toHaveBeenCalledTimes(2)
  })

  it("gives up after repeated folio races without writing", async () => {
    const stores = createInMemoryStores(DEVICE)
    const addOrder = vi.fn<OutboxStore["addOrder"]>().mockResolvedValue(false)
    const { outbox, onEnqueued } = outboxFor(DEVICE, { store: { ...stores.outbox, addOrder } })

    await expect(outbox.enqueueOrder(buildOrderDraft())).rejects.toThrow(FolioAllocationError)
    expect(onEnqueued).not.toHaveBeenCalled()
  })
})

describe("local tickets", () => {
  it("lists today's orders with their summary, flags unsynced ones and drops voided ones", async () => {
    const { outbox, localOrders } = outboxFor()
    const kept = await outbox.enqueueOrder(
      buildOrderDraft({
        channel: CHANNEL.counter,
        paymentMethod: PAYMENT_METHOD.cardTerminal,
        items: [
          buildItem({ quantity: 2, lineTotalCents: 8000 }),
          buildItem({ variantLabel: "Malteada", unitPriceCents: 5000, lineTotalCents: 5000 }),
        ],
        totalCents: 13000,
      }),
    )
    const voided = await outbox.enqueueOrder(buildOrderDraft())
    await outbox.enqueueVoid({
      orderId: voided.event.id,
      reason: "Error",
      voidedAt: FRIDAY_EVENING,
    })

    const tickets = await createLocalTicketSource({
      localOrders,
      clock: fixedClock(FRIDAY_EVENING),
    }).listToday()

    expect(tickets).toEqual([
      {
        id: kept.event.id,
        folio: "A-001",
        channel: CHANNEL.counter,
        paymentMethod: PAYMENT_METHOD.cardTerminal,
        itemsSummary: "2× Sencilla · Queso, Malteada",
        totalCents: 13000,
        soldAt: FRIDAY_EVENING,
        queued: true,
      },
    ])
  })
})
