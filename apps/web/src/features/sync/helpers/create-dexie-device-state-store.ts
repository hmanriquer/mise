import { DEVICE_STATE_KEY } from "../constants/database"
import { deviceRecordSchema, folioCounterSchema } from "../types/device-state"
import type { DeviceStateStore } from "../types/stores"
import { createDexieRecordStore } from "./create-dexie-record-store"
import { reconcileFolioCounter } from "./folio-counter"
import type { MiseDatabase } from "./mise-database"

const READ_WRITE = "rw"

export function createDexieDeviceStateStore({
  dexie,
  deviceState,
}: MiseDatabase): DeviceStateStore {
  const device = createDexieRecordStore(deviceState, DEVICE_STATE_KEY.device, deviceRecordSchema)
  const counter = createDexieRecordStore(
    deviceState,
    DEVICE_STATE_KEY.folioCounter,
    folioCounterSchema,
  )

  return {
    readDevice: () => device.read(),
    saveDevice: (record) =>
      dexie.transaction(READ_WRITE, deviceState, async () => {
        await device.save(record)
        await deviceState.delete(DEVICE_STATE_KEY.folioCounter)
      }),
    relabelDevice: (label) =>
      dexie.transaction(READ_WRITE, deviceState, async () => {
        const current = await device.read()
        if (current === null) {
          return null
        }
        const relabelled = { ...current, label }
        await device.save(relabelled)
        return relabelled
      }),
    readFolioCounter: () => counter.read(),
    raiseFolioCounter: (businessDate, serverLastSeq) =>
      dexie.transaction(READ_WRITE, deviceState, async () => {
        await counter.save(reconcileFolioCounter(await counter.read(), businessDate, serverLastSeq))
      }),
  }
}
