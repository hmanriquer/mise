import { env } from "cloudflare:workers"
import { AUDIT_ACTION, DEVICE_ERROR } from "@workspace/contracts"
import { describe, expect, it } from "vitest"
import { ERROR_CODES } from "../../shared"
import { auditRows } from "../../shared/__tests__/support/audit-rows"
import { createOwnerClient, type OwnerClient } from "../../shared/__tests__/support/owner-client"
import { DEVICE_CODES } from "../constants/device-settings"

const DEVICES_URL = "/api/v1/devices"
const CURRENT_DEVICE_URL = "/api/v1/devices/me"
const UNKNOWN_DEVICE_ID = "6f1c2a8e-3b1d-4c5e-9f00-1a2b3c4d5e6f"
const CREATED_AT_MS = Date.parse("2026-11-20T18:00:00.000Z")

async function signedInOwner(): Promise<OwnerClient> {
  const client = createOwnerClient()
  await client.bootstrap()
  return client
}

async function register(client: OwnerClient, label: string) {
  const response = await client.request(DEVICES_URL, { body: { label } })
  return { status: response.status, body: (await response.json()) as Record<string, string> }
}

function current(client: OwnerClient, deviceId: string) {
  return client.request(`${CURRENT_DEVICE_URL}?deviceId=${deviceId}`)
}

async function deviceRow(id: string) {
  return env.DB.prepare("SELECT code, label, last_seen_at, revoked_at FROM device WHERE id = ?")
    .bind(id)
    .first<{ code: string; label: string; last_seen_at: number | null }>()
}

async function insertDevice(code: string, revokedAt: number | null = null): Promise<void> {
  await env.DB.prepare(
    "INSERT INTO device (id, code, label, created_at, revoked_at) VALUES (?, ?, ?, ?, ?)",
  )
    .bind(crypto.randomUUID(), code, `Dispositivo ${code}`, CREATED_AT_MS, revokedAt)
    .run()
}

describe("POST /api/v1/devices", () => {
  it("gives two devices the codes A and B, and audits each registration", async () => {
    const client = await signedInOwner()

    const pc = await register(client, "PC mostrador")
    const tablet = await register(client, "Tableta")

    expect(pc).toMatchObject({ status: 201, body: { code: "A" } })
    expect(tablet).toMatchObject({ status: 201, body: { code: "B" } })
    expect(await deviceRow(pc.body.id ?? "")).toMatchObject({ code: "A", label: "PC mostrador" })
    expect(await auditRows(AUDIT_ACTION.deviceRegistered)).toEqual([
      { entityId: pc.body.id, details: { code: "A" } },
      { entityId: tablet.body.id, details: { code: "B" } },
    ])
  })

  it("reuses the letter of a revoked device", async () => {
    const client = await signedInOwner()
    await insertDevice("A", CREATED_AT_MS)

    expect((await register(client, "Tableta nueva")).body.code).toBe("A")
  })

  it("returns 409 once every letter from A to Z is taken", async () => {
    const client = await signedInOwner()
    for (const code of DEVICE_CODES) {
      await insertDevice(code)
    }

    const response = await register(client, "Una más")

    expect(response).toEqual({ status: 409, body: { error: DEVICE_ERROR.codesExhausted } })
  })

  it("returns 400 for a blank label", async () => {
    const client = await signedInOwner()

    expect(await register(client, "   ")).toEqual({
      status: 400,
      body: { error: ERROR_CODES.invalidBody },
    })
  })

  it("returns 401 without a session", async () => {
    expect((await register(createOwnerClient(), "Tableta")).status).toBe(401)
  })
})

describe("GET /api/v1/devices/me", () => {
  it("returns the device code and no folios yet, and records when it was seen", async () => {
    const client = await signedInOwner()
    const { body } = await register(client, "Tableta")
    const before = Date.now()

    const response = await current(client, body.id ?? "")

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ code: "A", maxFolioSeqToday: 0 })
    expect((await deviceRow(body.id ?? ""))?.last_seen_at).toBeGreaterThanOrEqual(before)
  })

  it("returns 404 for a device that was never registered", async () => {
    const response = await current(await signedInOwner(), UNKNOWN_DEVICE_ID)

    expect(response.status).toBe(404)
    expect(await response.json()).toEqual({ error: DEVICE_ERROR.notFound })
  })

  it("returns 403 for a revoked device", async () => {
    const client = await signedInOwner()
    const { body } = await register(client, "Tableta perdida")
    await env.DB.prepare("UPDATE device SET revoked_at = ? WHERE id = ?")
      .bind(CREATED_AT_MS, body.id ?? "")
      .run()

    const response = await current(client, body.id ?? "")

    expect(response.status).toBe(403)
    expect(await response.json()).toEqual({ error: DEVICE_ERROR.revoked })
  })

  it("returns 400 without a deviceId", async () => {
    const response = await (await signedInOwner()).request(CURRENT_DEVICE_URL)

    expect(response.status).toBe(400)
    expect(await response.json()).toEqual({ error: ERROR_CODES.invalidQuery })
  })
})
