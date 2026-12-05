import { env } from "cloudflare:workers"
import { AUDIT_ACTION, claimDevicePath, DEVICE_ERROR } from "@workspace/contracts"
import { describe, expect, it } from "vitest"
import { auditRows } from "../../shared/__tests__/support/audit-rows"
import { createOwnerClient, type OwnerClient } from "../../shared/__tests__/support/owner-client"
import { orderEvent } from "../../shared/__tests__/support/sync-events"
import { startSyncSession, syncResults } from "../../shared/__tests__/support/sync-session"
import { register, revoke } from "./support/device-client"

const API_PREFIX = "/api/v1"
const UNKNOWN_DEVICE_ID = "6f1c2a8e-3b1d-4c5e-9f00-1a2b3c4d5e6f"
const DAY_MS = 86_400_000

function claim(owner: OwnerClient, deviceId: string) {
  return owner.request(`${API_PREFIX}${claimDevicePath(deviceId)}`, { method: "POST" })
}

async function lastSeenAt(deviceId: string) {
  const row = await env.DB.prepare("SELECT last_seen_at FROM device WHERE id = ?")
    .bind(deviceId)
    .first<{ last_seen_at: number | null }>()
  return row?.last_seen_at ?? null
}

describe("POST /api/v1/devices/:id/claim", () => {
  it("hands back the device's letter, label and today's last folio, and audits it", async () => {
    const { client, deviceId } = await startSyncSession("Mostrador")
    const yesterday = Date.now() - DAY_MS
    await syncResults(client, [
      await orderEvent({ deviceId, folioSeq: 41 }),
      await orderEvent({ deviceId, folioSeq: 42 }),
      await orderEvent({ deviceId, folioSeq: 90 }, { soldAt: yesterday }),
    ])
    const before = Date.now()

    const response = await claim(client, deviceId)

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({
      id: deviceId,
      code: "A",
      label: "Mostrador",
      maxFolioSeqToday: 42,
    })
    expect(await lastSeenAt(deviceId)).toBeGreaterThanOrEqual(before)
    expect(await auditRows(AUDIT_ACTION.deviceReclaimed)).toEqual([
      { entityId: deviceId, details: { code: "A" } },
    ])
  })

  it("starts at folio 0 when the device has no sale today", async () => {
    const owner = createOwnerClient()
    await owner.bootstrap()
    const tablet = await register(owner, "Tableta")

    const response = await claim(owner, tablet.id)

    expect(await response.json()).toMatchObject({ code: "A", maxFolioSeqToday: 0 })
  })

  it("refuses a revoked device with 403 and audits nothing", async () => {
    const owner = createOwnerClient()
    await owner.bootstrap()
    const lost = await register(owner, "Tableta perdida")
    await revoke(owner, lost.id)

    const response = await claim(owner, lost.id)

    expect(response.status).toBe(403)
    expect(await response.json()).toEqual({ error: DEVICE_ERROR.revoked })
    expect(await auditRows(AUDIT_ACTION.deviceReclaimed)).toEqual([])
  })

  it("returns 404 for a device that was never registered", async () => {
    const owner = createOwnerClient()
    await owner.bootstrap()

    const response = await claim(owner, UNKNOWN_DEVICE_ID)

    expect(response.status).toBe(404)
    expect(await response.json()).toEqual({ error: DEVICE_ERROR.notFound })
  })

  it("returns 401 without a session", async () => {
    const owner = createOwnerClient()
    await owner.bootstrap()
    const tablet = await register(owner, "Tableta")

    expect((await claim(createOwnerClient(), tablet.id)).status).toBe(401)
  })
})
