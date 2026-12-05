import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"
import {
  createDeviceStatusStores,
  DeviceStatusProvider,
  describeDevice,
  SYNC_PHASE,
} from "@/features/shared"
import { createFakeNetwork, fixedClock } from "@/test/fakes"
import { SYNC_FEATURE_COPY } from "../constants/copy"
import { timerScheduler } from "../helpers/browser-triggers"
import { createDeviceRegistry } from "../helpers/create-device-registry"
import { createOutbox } from "../helpers/create-outbox"
import { createSyncEngine } from "../helpers/create-sync-engine"
import { SyncProvider } from "../providers/sync-provider"
import { OfflineSyncSection } from "../sections/offline-sync-section"
import type { DeviceRecord } from "../types/device-state"
import { DEVICE_OUTCOME, type DeviceGateway } from "../types/gateways"
import { acceptAll, controllableFocus } from "./support/engine-harness"
import { createInMemoryStores } from "./support/in-memory-stores"
import { DEVICE, FRIDAY, FRIDAY_EVENING, sequentialIds } from "./support/sync-fixtures"

const COPY = SYNC_FEATURE_COPY.deviceRegistration

function fakeDeviceGateway(overrides: Partial<DeviceGateway> = {}): DeviceGateway {
  return {
    register: vi.fn(async () => ({
      outcome: DEVICE_OUTCOME.registered,
      device: { id: "device-b", code: "B" },
    })),
    current: vi.fn(async () => ({ outcome: DEVICE_OUTCOME.found, maxFolioSeqToday: 41 })),
    ...overrides,
  }
}

function renderSection(options: {
  stored?: DeviceRecord
  online?: boolean
  gateway?: DeviceGateway
}) {
  const stores = createDeviceStatusStores()
  const memory = createInMemoryStores(options.stored ?? null)
  const network = createFakeNetwork(options.online ?? true)
  const gateway = options.gateway ?? fakeDeviceGateway()
  const clock = fixedClock(FRIDAY_EVENING)
  const sync = {
    network,
    devices: createDeviceRegistry({
      store: memory.deviceState,
      gateway,
      identity: stores.device,
      status: stores.sync,
      clock,
    }),
    engine: createSyncEngine({
      outbox: memory.outbox,
      gateway: { send: async (events) => acceptAll(events) },
      status: stores.sync,
      network,
      focus: controllableFocus(),
      scheduler: timerScheduler,
      random: Math.random,
      onSettled: () => undefined,
    }),
    outbox: createOutbox({
      store: memory.outbox,
      device: memory.deviceState,
      clock,
      ids: sequentialIds(),
      onEnqueued: () => undefined,
    }),
  }
  render(
    <QueryClientProvider client={new QueryClient()}>
      <DeviceStatusProvider stores={stores} network={network}>
        <SyncProvider value={sync}>
          <OfflineSyncSection />
        </SyncProvider>
      </DeviceStatusProvider>
    </QueryClientProvider>,
  )
  const identity = () => describeDevice(stores.device.getState().identity)
  const syncPhase = () => stores.sync.getState().status.phase
  return { gateway, memory, identity, syncPhase }
}

describe("OfflineSyncSection device registration", () => {
  it("asks for a label on the first start, registers it and keeps the device", async () => {
    const { gateway, memory, identity } = renderSection({})
    const user = userEvent.setup()

    const dialog = await screen.findByRole("dialog", { name: COPY.title })
    const label = within(dialog).getByLabelText(COPY.label)
    expect(label).toHaveValue(COPY.defaultLabel)
    await user.clear(label)
    await user.type(label, "Barra")
    await user.click(within(dialog).getByRole("button", { name: COPY.submit }))

    await vi.waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument())
    expect(gateway.register).toHaveBeenCalledWith("Barra")
    expect(identity()).toBe("Dispositivo B · Barra")
    expect(await memory.deviceState.readDevice()).toEqual({
      id: "device-b",
      code: "B",
      label: "Barra",
    })
  })

  it("asks again for a valid label instead of sending a blank one", async () => {
    const { gateway } = renderSection({})
    const user = userEvent.setup()

    const dialog = await screen.findByRole("dialog", { name: COPY.title })
    await user.clear(within(dialog).getByLabelText(COPY.label))
    await user.click(within(dialog).getByRole("button", { name: COPY.submit }))

    expect(await within(dialog).findByText(COPY.invalidLabel)).toBeVisible()
    expect(gateway.register).not.toHaveBeenCalled()
  })

  it("explains when every device letter is taken", async () => {
    renderSection({
      gateway: fakeDeviceGateway({
        register: vi.fn(async () => ({ outcome: DEVICE_OUTCOME.codesExhausted })),
      }),
    })
    const user = userEvent.setup()

    const dialog = await screen.findByRole("dialog", { name: COPY.title })
    await user.click(within(dialog).getByRole("button", { name: COPY.submit }))

    expect(await within(dialog).findByText(COPY.codesExhausted)).toBeVisible()
  })

  it("uses the stored device and reconciles its folios with the server's", async () => {
    const { gateway, memory, identity } = renderSection({ stored: DEVICE })

    await vi.waitFor(() =>
      expect(memory.deviceState.readFolioCounter()).resolves.toEqual({
        businessDate: FRIDAY,
        lastSeq: 41,
      }),
    )
    expect(gateway.current).toHaveBeenCalledWith(DEVICE.id)
    expect(identity()).toBe("Dispositivo A · Mostrador")
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
  })

  it("stops syncing when the server says this device was deactivated", async () => {
    const { syncPhase } = renderSection({
      stored: DEVICE,
      gateway: fakeDeviceGateway({
        current: vi.fn(async () => ({ outcome: DEVICE_OUTCOME.revoked })),
      }),
    })

    await vi.waitFor(() => expect(syncPhase()).toBe(SYNC_PHASE.deviceRevoked))
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
  })

  it("waits for a connection before asking or reconciling", async () => {
    const { gateway, identity } = renderSection({ online: false })

    await vi.waitFor(() => expect(identity()).toBe("Dispositivo sin registrar"))
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    expect(gateway.current).not.toHaveBeenCalled()
  })
})
