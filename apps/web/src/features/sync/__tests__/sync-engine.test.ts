import {
  SYNC_BATCH_SIZE,
  SYNC_REJECTION_REASON,
  SYNC_RESULT,
  type SyncEvent,
} from "@workspace/contracts"
import { afterEach, describe, expect, it, vi } from "vitest"
import { SYNC_PHASE } from "@/features/shared"
import { SYNC_BACKOFF_BASE_MS, SYNC_INTERVAL_MS } from "../constants/sync-settings"
import { SYNC_SEND_OUTCOME, type SyncSendResult } from "../types/gateways"
import { LOCAL_ORDER_SYNC_STATE } from "../types/local-order"
import { acceptAll, createEngineHarness, delivered } from "./support/engine-harness"
import { FRIDAY } from "./support/sync-fixtures"

const FAILED: SyncSendResult = { outcome: SYNC_SEND_OUTCOME.failed }
const FIRST_RETRY_MS = SYNC_BACKOFF_BASE_MS / 2

afterEach(() => {
  vi.useRealTimers()
})

describe("sync engine", () => {
  it("drains the outbox in batches of SYNC_BATCH_SIZE and ends synced", async () => {
    const harness = createEngineHarness()
    await harness.enqueueOrders(SYNC_BATCH_SIZE + 5)

    await harness.engine.syncNow()

    expect(harness.send.mock.calls.map(([events]) => events.length)).toEqual([SYNC_BATCH_SIZE, 5])
    expect(harness.status()).toEqual({ phase: SYNC_PHASE.idle, queuedCount: 0, attention: [] })
    const orders = await harness.stores.localOrders.listForBusinessDate(FRIDAY)
    expect(orders.every((order) => order.sync.state === LOCAL_ORDER_SYNC_STATE.synced)).toBe(true)
    expect(harness.onSettled).toHaveBeenCalledTimes(2)
  })

  it("runs one sync at a time and picks up what was queued meanwhile", async () => {
    const harness = createEngineHarness()
    await harness.enqueueOrders(1)
    let release: () => void = () => undefined
    harness.send.mockImplementationOnce(
      (events: SyncEvent[]) =>
        new Promise((resolve) => {
          release = () => resolve(acceptAll(events))
        }),
    )

    const first = harness.engine.syncNow()
    await vi.waitFor(() => expect(harness.send).toHaveBeenCalledTimes(1))
    await harness.enqueueOrders(1)
    const second = harness.engine.syncNow()
    release()
    await Promise.all([first, second])

    expect(harness.send).toHaveBeenCalledTimes(2)
    expect(harness.status().queuedCount).toBe(0)
  })

  it("keeps conflicts and rejections for attention and never sends them again", async () => {
    const harness = createEngineHarness()
    await harness.enqueueOrders(2)
    harness.send.mockImplementationOnce(async ([conflicting, rejected]: SyncEvent[]) =>
      delivered([
        { id: conflicting?.id ?? "", result: SYNC_RESULT.conflict },
        {
          id: rejected?.id ?? "",
          result: SYNC_RESULT.rejected,
          reason: SYNC_REJECTION_REASON.folioTaken,
        },
      ]),
    )

    await harness.engine.syncNow()
    await harness.engine.syncNow()

    expect(harness.send).toHaveBeenCalledTimes(1)
    expect(harness.status().attention).toEqual([
      expect.objectContaining({ folio: "A-001", result: SYNC_RESULT.conflict, reason: null }),
      expect.objectContaining({ folio: "A-002", reason: SYNC_REJECTION_REASON.folioTaken }),
    ])
    expect(await harness.stores.outbox.list()).toHaveLength(2)
  })

  it("pauses on 401 with the outbox intact until the shell starts again", async () => {
    const harness = createEngineHarness()
    await harness.enqueueOrders(1)
    harness.send.mockResolvedValueOnce({ outcome: SYNC_SEND_OUTCOME.sessionExpired })

    await harness.engine.syncNow()
    await harness.engine.syncNow()

    expect(harness.status().phase).toBe(SYNC_PHASE.sessionExpired)
    expect(harness.send).toHaveBeenCalledTimes(1)
    expect(await harness.stores.outbox.list()).toHaveLength(1)

    const stop = harness.engine.start()
    await harness.engine.syncNow()
    stop()

    expect(harness.status()).toMatchObject({ phase: SYNC_PHASE.idle, queuedCount: 0 })
  })

  it("stops for good on a revoked device and keeps its outbox", async () => {
    vi.useFakeTimers()
    const harness = createEngineHarness()
    await harness.enqueueOrders(2)
    harness.send.mockResolvedValue({ outcome: SYNC_SEND_OUTCOME.deviceRevoked })

    await harness.engine.syncNow()
    await vi.advanceTimersByTimeAsync(SYNC_INTERVAL_MS)

    expect(harness.status()).toMatchObject({ phase: SYNC_PHASE.deviceRevoked, queuedCount: 2 })
    expect(harness.send).toHaveBeenCalledTimes(1)
    expect(vi.getTimerCount()).toBe(0)
  })

  it("retries after an exponential backoff with jitter", async () => {
    vi.useFakeTimers()
    const harness = createEngineHarness()
    await harness.enqueueOrders(1)
    harness.send.mockResolvedValueOnce(FAILED).mockResolvedValueOnce(FAILED)

    await harness.engine.syncNow()
    expect(harness.status().phase).toBe(SYNC_PHASE.retrying)
    await vi.advanceTimersByTimeAsync(FIRST_RETRY_MS)
    expect(harness.send).toHaveBeenCalledTimes(2)
    await vi.advanceTimersByTimeAsync(FIRST_RETRY_MS)
    expect(harness.send).toHaveBeenCalledTimes(2)
    await vi.advanceTimersByTimeAsync(FIRST_RETRY_MS)

    expect(harness.send).toHaveBeenCalledTimes(3)
    expect(harness.status()).toMatchObject({ phase: SYNC_PHASE.idle, queuedCount: 0 })
  })

  it("syncs on start, when the network comes back, on focus and every SYNC_INTERVAL_MS", async () => {
    vi.useFakeTimers()
    const harness = createEngineHarness({ online: false })
    await harness.enqueueOrders(1)
    const stop = harness.engine.start()

    await vi.advanceTimersByTimeAsync(SYNC_INTERVAL_MS)
    expect(harness.send).not.toHaveBeenCalled()
    expect(harness.status().queuedCount).toBe(1)

    harness.network.set(true)
    await vi.waitFor(() => expect(harness.status().queuedCount).toBe(0))

    await harness.enqueueOrders(1)
    harness.focus.focus()
    await vi.waitFor(() => expect(harness.send).toHaveBeenCalledTimes(2))

    await harness.enqueueOrders(1)
    await vi.advanceTimersByTimeAsync(SYNC_INTERVAL_MS)
    expect(harness.send).toHaveBeenCalledTimes(3)
    stop()
  })
})
