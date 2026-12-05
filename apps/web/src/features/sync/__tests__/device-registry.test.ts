import { describe, expect, it, vi } from "vitest"
import { createDeviceStatusStores, DEVICE_PHASE } from "@/features/shared"
import { fixedClock } from "@/test/fakes"
import { createDeviceRegistry } from "../helpers/create-device-registry"
import { nextFolioCounter } from "../helpers/folio-counter"
import type { DeviceRecord } from "../types/device-state"
import { type ClaimDeviceResult, DEVICE_OUTCOME } from "../types/gateways"
import { createInMemoryStores } from "./support/in-memory-stores"
import { DEVICE, FRIDAY, FRIDAY_EVENING } from "./support/sync-fixtures"

const FAILED: ClaimDeviceResult = { outcome: DEVICE_OUTCOME.failed }

function setup(stored: DeviceRecord | null, claimed: ClaimDeviceResult = FAILED) {
  const stores = createDeviceStatusStores()
  const memory = createInMemoryStores(stored)
  const registry = createDeviceRegistry({
    store: memory.deviceState,
    gateway: {
      register: vi.fn(async () => ({ outcome: DEVICE_OUTCOME.failed })),
      current: vi.fn(async () => ({ outcome: DEVICE_OUTCOME.failed })),
      claim: vi.fn(async () => claimed),
      list: vi.fn(async () => []),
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

describe("device registry claim", () => {
  it("takes back the letter and continues after the server's last folio of today", async () => {
    const { registry, identity, deviceState } = setup(null, {
      outcome: DEVICE_OUTCOME.claimed,
      device: { ...DEVICE, maxFolioSeqToday: 41 },
    })

    await registry.claim(DEVICE.id)

    expect(await deviceState.readDevice()).toEqual(DEVICE)
    expect(identity.getState().identity).toEqual({
      phase: DEVICE_PHASE.registered,
      code: DEVICE.code,
      label: DEVICE.label,
    })
    expect(nextFolioCounter(await deviceState.readFolioCounter(), FRIDAY)).toEqual({
      businessDate: FRIDAY,
      lastSeq: 42,
    })
  })

  it("stays unregistered when the server refuses the claim", async () => {
    const { registry, identity, deviceState } = setup(null, { outcome: DEVICE_OUTCOME.revoked })
    await registry.load()

    expect(await registry.claim(DEVICE.id)).toEqual({ outcome: DEVICE_OUTCOME.revoked })
    expect(await deviceState.readDevice()).toBeNull()
    expect(identity.getState().identity).toEqual({ phase: DEVICE_PHASE.unregistered })
  })
})
