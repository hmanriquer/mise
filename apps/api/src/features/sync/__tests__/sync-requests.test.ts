import { DEVICE_ERROR, SYNC_BATCH_SIZE, SYNC_ERROR, SYNC_RESULT } from "@workspace/contracts"
import { describe, expect, it } from "vitest"
import { ERROR_CODES } from "../../shared"
import { createOwnerClient } from "../../shared/__tests__/support/owner-client"
import { orderEvent } from "../../shared/__tests__/support/sync-events"
import {
  postSync,
  revokeDevice,
  rowCounts,
  SYNC_URL,
  startSyncSession,
  syncResults,
} from "../../shared/__tests__/support/sync-session"

function orderBatch(deviceId: string, size: number) {
  return Promise.all(
    Array.from({ length: size }, (_, index) => orderEvent({ deviceId, folioSeq: index + 1 })),
  )
}

describe("POST /api/v1/sync requests", () => {
  it(`accepts a full batch of ${SYNC_BATCH_SIZE} events in one request`, async () => {
    const { client, deviceId } = await startSyncSession()

    const results = await syncResults(client, await orderBatch(deviceId, SYNC_BATCH_SIZE))

    expect(results).toHaveLength(SYNC_BATCH_SIZE)
    expect(results.every((result) => result.result === SYNC_RESULT.accepted)).toBe(true)
    expect(await rowCounts()).toMatchObject({ order: SYNC_BATCH_SIZE, order_item: 50 })
  })

  it("refuses a larger batch with 413 and writes nothing", async () => {
    const { client, deviceId } = await startSyncSession()

    const response = await postSync(client, await orderBatch(deviceId, SYNC_BATCH_SIZE + 1))

    expect(response.status).toBe(413)
    expect(await response.json()).toEqual({ error: SYNC_ERROR.batchTooLarge })
    expect((await rowCounts()).order).toBe(0)
  })

  it("refuses the whole batch with 403 when its device was revoked, so the outbox stays", async () => {
    const { client, deviceId } = await startSyncSession()
    await revokeDevice(deviceId)

    const response = await postSync(client, [await orderEvent({ deviceId, folioSeq: 1 })])

    expect(response.status).toBe(403)
    expect(await response.json()).toEqual({ error: DEVICE_ERROR.revoked })
    expect((await rowCounts()).order).toBe(0)
  })

  it("answers an empty batch with no results", async () => {
    const { client } = await startSyncSession()

    expect(await syncResults(client, [])).toEqual([])
  })

  it.each([
    ["no events list", { orders: [] }],
    ["an event without an id", { events: [{ type: "OrderCreated" }] }],
  ])("returns 400 for %s", async (_case, body) => {
    const { client } = await startSyncSession()

    const response = await client.request(SYNC_URL, { body })

    expect(response.status).toBe(400)
    expect(await response.json()).toEqual({ error: ERROR_CODES.invalidBody })
  })

  it("returns 401 without a session", async () => {
    const response = await createOwnerClient().request(SYNC_URL, { body: { events: [] } })

    expect(response.status).toBe(401)
  })
})
