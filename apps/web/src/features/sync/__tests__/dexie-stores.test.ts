import { catalogResponseSchema } from "@workspace/contracts"
import { Dexie } from "dexie"
import { IDBFactory, IDBKeyRange } from "fake-indexeddb"
import { describe, expect, it } from "vitest"
import { z } from "zod"
import { fixedClock } from "@/test/fakes"
import { MISE_DATABASE_NAME, SINGLE_RECORD_KEY } from "../constants/database"
import { createDexieDeviceStateStore } from "../helpers/create-dexie-device-state-store"
import { createDexieLocalOrderStore } from "../helpers/create-dexie-local-order-store"
import { createDexieOutboxStore } from "../helpers/create-dexie-outbox-store"
import { createDexieRecordStore } from "../helpers/create-dexie-record-store"
import { createOutbox } from "../helpers/create-outbox"
import { defineMiseDatabase, type MiseDatabase } from "../helpers/mise-database"
import { describeOfflineStoresContract } from "./support/offline-stores-contract"
import {
  buildOrderDraft,
  DEVICE,
  FRIDAY,
  FRIDAY_EVENING,
  sequentialIds,
} from "./support/sync-fixtures"

// A fresh IndexedDB per test; reopening the same factory is a browser restart.
function openDatabase(factory: IDBFactory): MiseDatabase {
  return defineMiseDatabase(new Dexie(MISE_DATABASE_NAME, { indexedDB: factory, IDBKeyRange }))
}

function storesOf(database: MiseDatabase) {
  return {
    outbox: createDexieOutboxStore(database),
    deviceState: createDexieDeviceStateStore(database),
    localOrders: createDexieLocalOrderStore(database),
  }
}

describeOfflineStoresContract("Dexie", () => storesOf(openDatabase(new IDBFactory())))

describe("Dexie offline database", () => {
  it("keeps the device, the outbox and local orders after the database is reopened", async () => {
    const factory = new IDBFactory()
    const before = openDatabase(factory)
    const stores = storesOf(before)
    await stores.deviceState.saveDevice(DEVICE)
    const { event } = await createOutbox({
      store: stores.outbox,
      device: stores.deviceState,
      clock: fixedClock(FRIDAY_EVENING),
      ids: sequentialIds(),
      onEnqueued: () => undefined,
    }).enqueueOrder(buildOrderDraft())
    before.dexie.close()

    const after = storesOf(openDatabase(factory))

    expect(await after.deviceState.readDevice()).toEqual(DEVICE)
    expect(await after.outbox.list()).toEqual([
      { id: event.id, event, folio: "A-001", attention: null },
    ])
    expect((await after.localOrders.listForBusinessDate(FRIDAY)).map((order) => order.id)).toEqual([
      event.id,
    ])
  })

  it("reads a stored value that no longer parses as missing", async () => {
    const database = openDatabase(new IDBFactory())
    await database.catalogSnapshot.put({ key: SINGLE_RECORD_KEY, value: { version: 1 } })

    const store = createDexieRecordStore(
      database.catalogSnapshot,
      SINGLE_RECORD_KEY,
      z.object({ etag: z.string(), catalog: catalogResponseSchema }),
    )

    expect(await store.read()).toBeNull()
  })

  it("refuses to queue an entry that does not parse", async () => {
    const stores = storesOf(openDatabase(new IDBFactory()))

    await expect(stores.outbox.addExpense({ id: "not-a-uuid" } as never)).rejects.toThrow()
    expect(await stores.outbox.list()).toEqual([])
  })
})
