import {
  AUDIT_ACTION,
  DEVICE_ERROR,
  deviceListResponseSchema,
  deviceSummarySchema,
  SYNC_RESULT,
  syncResponseSchema,
} from "@workspace/contracts"
import { describe, expect, it } from "vitest"
import { ERROR_CODES } from "../../shared"
import { auditRows } from "../../shared/__tests__/support/audit-rows"
import { createOwnerClient } from "../../shared/__tests__/support/owner-client"
import {
  DEVICES_URL,
  expenseCount,
  register,
  rename,
  revoke,
  signedInOwner,
  syncOneExpense,
} from "./support/device-client"

const UNKNOWN_DEVICE_ID = "6f1c2a8e-3b1d-4c5e-9f00-1a2b3c4d5e6f"

describe("GET /api/v1/devices", () => {
  it("lists every device, revoked ones included, oldest first", async () => {
    const owner = await signedInOwner()
    const pc = await register(owner, "PC mostrador")
    const tablet = await register(owner, "Tableta")
    await revoke(owner, tablet.id)

    const response = await owner.request(DEVICES_URL)

    expect(response.status).toBe(200)
    const { devices } = deviceListResponseSchema.parse(await response.json())
    expect(devices).toMatchObject([
      { id: pc.id, code: "A", label: "PC mostrador", lastSeenAt: null, revokedAt: null },
      { id: tablet.id, code: "B", label: "Tableta", revokedAt: expect.any(Number) },
    ])
  })

  it("returns 401 without a session", async () => {
    expect((await createOwnerClient().request(DEVICES_URL)).status).toBe(401)
  })
})

describe("PATCH /api/v1/devices/:id", () => {
  it("renames the device and audits the old and new label", async () => {
    const owner = await signedInOwner()
    const { id } = await register(owner, "Tableta")

    const response = await rename(owner, id, "Tableta cocina")

    expect(response.status).toBe(200)
    expect(deviceSummarySchema.parse(await response.json())).toMatchObject({
      id,
      label: "Tableta cocina",
    })
    expect(await auditRows(AUDIT_ACTION.deviceUpdated)).toEqual([
      { entityId: id, details: { previousLabel: "Tableta", label: "Tableta cocina" } },
    ])
  })

  it("returns 403 for a revoked device", async () => {
    const owner = await signedInOwner()
    const { id } = await register(owner, "Tableta")
    await revoke(owner, id)

    const response = await rename(owner, id, "Otra")

    expect(response.status).toBe(403)
    expect(await response.json()).toEqual({ error: DEVICE_ERROR.revoked })
  })

  it("returns 404 for an unknown device and 400 for a blank label", async () => {
    const owner = await signedInOwner()
    const { id } = await register(owner, "Tableta")

    expect((await rename(owner, UNKNOWN_DEVICE_ID, "Otra")).status).toBe(404)
    const blank = await rename(owner, id, "  ")
    expect(blank.status).toBe(400)
    expect(await blank.json()).toEqual({ error: ERROR_CODES.invalidBody })
  })
})

describe("POST /api/v1/devices/:id/revoke", () => {
  it("revokes once and audits once, however often it is called", async () => {
    const owner = await signedInOwner()
    const { id } = await register(owner, "Tableta perdida")

    const first = deviceSummarySchema.parse(await (await revoke(owner, id)).json())
    const again = await revoke(owner, id)

    expect(first.revokedAt).toEqual(expect.any(Number))
    expect(again.status).toBe(200)
    expect(deviceSummarySchema.parse(await again.json()).revokedAt).toBe(first.revokedAt)
    expect(await auditRows(AUDIT_ACTION.deviceRevoked)).toEqual([
      { entityId: id, details: { code: "A" } },
    ])
  })

  it("makes the device's next sync fail with 403 and write nothing, so its outbox keeps it", async () => {
    const owner = await signedInOwner()
    const { id } = await register(owner, "Tableta perdida")
    const first = syncResponseSchema.parse(await (await syncOneExpense(owner, id)).json())
    expect(first.results[0]?.result).toBe(SYNC_RESULT.accepted)
    await revoke(owner, id)

    const response = await syncOneExpense(owner, id)

    expect(response.status).toBe(403)
    expect(await response.json()).toEqual({ error: DEVICE_ERROR.revoked })
    expect(await expenseCount()).toBe(1)
    expect((await owner.request(`${DEVICES_URL}/me?deviceId=${id}`)).status).toBe(403)
  })

  it("frees the letter for the device's new registration", async () => {
    const owner = await signedInOwner()
    const lost = await register(owner, "Tableta")
    await revoke(owner, lost.id)

    const replacement = await register(owner, "Tableta")

    expect(replacement.code).toBe(lost.code)
    expect(replacement.id).not.toBe(lost.id)
    expect((await syncOneExpense(owner, replacement.id)).status).toBe(200)
  })

  it("returns 404 for an unknown device", async () => {
    const response = await revoke(await signedInOwner(), UNKNOWN_DEVICE_ID)

    expect(response.status).toBe(404)
    expect(await response.json()).toEqual({ error: DEVICE_ERROR.notFound })
  })
})
