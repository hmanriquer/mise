import { toBusinessDate } from "@workspace/contracts"
import { describe, expect, it } from "vitest"
import { orderEvent } from "../../shared/__tests__/support/sync-events"
import {
  CURRENT_DEVICE_URL,
  registerDevice,
  startSyncSession,
  syncResults,
} from "../../shared/__tests__/support/sync-session"

const ONE_DAY_MS = 24 * 60 * 60 * 1000

describe("GET /api/v1/devices/me after a sync", () => {
  it("reports the highest folio seq the device synced today, voided or not", async () => {
    const { client, deviceId } = await startSyncSession()
    const yesterday = Date.now() - ONE_DAY_MS
    await syncResults(client, [
      await orderEvent({ deviceId, folioSeq: 3 }),
      await orderEvent({ deviceId, folioSeq: 9 }),
      await orderEvent({ deviceId, folioSeq: 40 }, { soldAt: yesterday }),
    ])

    const response = await client.request(`${CURRENT_DEVICE_URL}?deviceId=${deviceId}`)

    expect(await response.json()).toEqual({ code: "A", maxFolioSeqToday: 9 })
    expect(toBusinessDate(yesterday)).not.toBe(toBusinessDate(Date.now()))
  })

  it("counts only the asking device's folios", async () => {
    const { client, deviceId } = await startSyncSession()
    const tablet = await registerDevice(client, "Tableta")
    await syncResults(client, [await orderEvent({ deviceId, folioSeq: 5 })])

    const response = await client.request(`${CURRENT_DEVICE_URL}?deviceId=${tablet.id}`)

    expect(await response.json()).toEqual({ code: "B", maxFolioSeqToday: 0 })
  })
})
