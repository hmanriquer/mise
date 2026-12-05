import { describe, expect, it, vi } from "vitest"
import { createDeviceStatusStores, DEVICE_PHASE } from "@/features/shared"
import { fixedClock } from "@/test/fakes"
import { createDeviceRegistry } from "../helpers/create-device-registry"
import type { DeviceRecord } from "../types/device-state"
import { DEVICE_OUTCOME } from "../types/gateways"
import { createInMemoryStores } from "./support/in-memory-stores"
import { DEVICE, FRIDAY, FRIDAY_EVENING } from "./support/sync-fixtures"

function setup(stored: DeviceRecord | null) {
  const stores = createDeviceStatusStores()
  const memory = createInMemoryStores(stored)
  const registry = createDeviceRegistry({
    store: memory.deviceState,
    gateway: {
      register: vi.fn(async () => ({ outcome: DEVICE_OUTCOME.failed })),
      current: vi.fn(async () => ({ outcome: DEVICE_OUTCOME.failed })),
    },
    identity: stores.device,
    status: stores.sync,
    clock: fixedClock(FRIDAY_EVENING),
  })
  return { registry, identity: stores.device, deviceState: memory.deviceState }
}

describe("device registry relabel", () => {
  it("stores the new label and shows it in the shell, keeping the folio counter", async () => {
    const { registry, identity, deviceState } = setup(DEVICE)
    await registry.load()
    await deviceState.raiseFolioCounter(FRIDAY, 12)

    await registry.relabel("Caja")

    expect(identity.getState().identity).toEqual({
      phase: DEVICE_PHASE.registered,
      code: DEVICE.code,
      label: "Caja",
    })
    expect(await deviceState.readFolioCounter()).toEqual({ businessDate: FRIDAY, lastSeq: 12 })
  })

  it("leaves an unregistered device unregistered", async () => {
    const { registry, identity } = setup(null)
    await registry.load()

    await registry.relabel("Caja")

    expect(identity.getState().identity).toEqual({ phase: DEVICE_PHASE.unregistered })
  })
})
