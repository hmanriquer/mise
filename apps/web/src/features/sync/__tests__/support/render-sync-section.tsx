import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { render } from "@testing-library/react"
import { vi } from "vitest"
import { createDeviceStatusStores, DeviceStatusProvider, describeDevice } from "@/features/shared"
import { createFakeNetwork, fixedClock } from "@/test/fakes"
import { timerScheduler } from "../../helpers/browser-triggers"
import { createDeviceRegistry } from "../../helpers/create-device-registry"
import { createOutbox } from "../../helpers/create-outbox"
import { createSyncEngine } from "../../helpers/create-sync-engine"
import { SyncProvider } from "../../providers/sync-provider"
import { OfflineSyncSection } from "../../sections/offline-sync-section"
import type { DeviceRecord } from "../../types/device-state"
import { DEVICE_OUTCOME, type DeviceGateway } from "../../types/gateways"
import { acceptAll, controllableFocus } from "./engine-harness"
import { createInMemoryStores } from "./in-memory-stores"
import { FRIDAY_EVENING, sequentialIds } from "./sync-fixtures"

export function fakeDeviceGateway(overrides: Partial<DeviceGateway> = {}): DeviceGateway {
  return {
    register: vi.fn(async () => ({
      outcome: DEVICE_OUTCOME.registered,
      device: { id: "device-b", code: "B" },
    })),
    current: vi.fn(async () => ({ outcome: DEVICE_OUTCOME.found, maxFolioSeqToday: 41 })),
    claim: vi.fn(async () => ({ outcome: DEVICE_OUTCOME.failed })),
    list: vi.fn(async () => []),
    ...overrides,
  }
}

export function renderSyncSection(options: {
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
