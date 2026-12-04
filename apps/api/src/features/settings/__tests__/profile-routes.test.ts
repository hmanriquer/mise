import { env } from "cloudflare:workers"
import {
  AUDIT_ACTION,
  businessProfileSchema,
  PROFILE_ERROR,
  type UpdateBusinessProfileRequest,
} from "@workspace/contracts"
import { createDatabase } from "@workspace/db"
import { describe, expect, it } from "vitest"
import { buildAuditLogRow, ERROR_CODES } from "../../shared"
import { auditRows } from "../../shared/__tests__/support/audit-rows"
import { createOwnerClient, type OwnerClient } from "../../shared/__tests__/support/owner-client"
import { seedMenu } from "../../shared/__tests__/support/seed-menu"
import { createProfileRepository } from "../repositories/profile-repository"

const PROFILE_URL = "/api/v1/settings/profile"
const SEEDED_VERSION = 1
const NEW_FOOTER = "¡Gracias por tu compra! Síguenos en Instagram"

const EDIT: UpdateBusinessProfileRequest = {
  version: SEEDED_VERSION,
  name: "Reina de Espadas",
  tagline: "Sabor digno de la realeza",
  ticketHeader: null,
  ticketFooter: NEW_FOOTER,
  printCustomerTicket: false,
}

async function signedInOwner(): Promise<OwnerClient> {
  await seedMenu()
  const owner = createOwnerClient()
  await owner.bootstrap()
  return owner
}

function save(owner: OwnerClient, body: unknown) {
  return owner.request(PROFILE_URL, { method: "PUT", body })
}

async function readProfile(owner: OwnerClient) {
  const response = await owner.request(PROFILE_URL)
  expect(response.status).toBe(200)
  return businessProfileSchema.parse(await response.json())
}

describe("GET /api/v1/settings/profile", () => {
  it("returns the seeded profile with everything a ticket prints", async () => {
    const profile = await readProfile(await signedInOwner())

    expect(profile).toMatchObject({
      name: "Reina de Espadas",
      tagline: "Sabor digno de la realeza",
      ticketHeader: null,
      ticketFooter: null,
      printCustomerTicket: true,
      version: SEEDED_VERSION,
    })
  })

  it("returns 404 before the menu seed wrote the profile", async () => {
    const owner = createOwnerClient()
    await owner.bootstrap()

    const response = await owner.request(PROFILE_URL)

    expect(response.status).toBe(404)
    expect(await response.json()).toEqual({ error: PROFILE_ERROR.notFound })
  })

  it("returns 401 without a session", async () => {
    expect((await createOwnerClient().request(PROFILE_URL)).status).toBe(401)
  })
})

describe("PUT /api/v1/settings/profile", () => {
  it("saves the edit, bumps the version and audits the changed fields", async () => {
    const owner = await signedInOwner()

    const response = await save(owner, EDIT)

    expect(response.status).toBe(200)
    const saved = businessProfileSchema.parse(await response.json())
    expect(saved).toMatchObject({ ticketFooter: NEW_FOOTER, printCustomerTicket: false })
    expect(saved.version).toBe(SEEDED_VERSION + 1)
    expect(await readProfile(owner)).toEqual(saved)
    expect(await auditRows(AUDIT_ACTION.profileUpdated)).toEqual([
      { entityId: "1", details: { changedFields: "ticketFooter,printCustomerTicket" } },
    ])
  })

  it("returns 409 for a stale version and changes nothing", async () => {
    const owner = await signedInOwner()
    await save(owner, EDIT)

    const response = await save(owner, { ...EDIT, ticketFooter: "Otra cosa" })

    expect(response.status).toBe(409)
    expect(await response.json()).toEqual({ error: PROFILE_ERROR.versionConflict })
    expect((await readProfile(owner)).ticketFooter).toBe(NEW_FOOTER)
    expect(await auditRows(AUDIT_ACTION.profileUpdated)).toHaveLength(1)
  })

  it("keeps the version and writes no audit when nothing changed", async () => {
    const owner = await signedInOwner()
    const current = await readProfile(owner)

    const response = await save(owner, { ...current, ticketHeader: "   " })

    expect(response.status).toBe(200)
    expect(businessProfileSchema.parse(await response.json()).version).toBe(SEEDED_VERSION)
    expect(await auditRows(AUDIT_ACTION.profileUpdated)).toEqual([])
  })

  it("returns 400 for a blank name", async () => {
    const response = await save(await signedInOwner(), { ...EDIT, name: "  " })

    expect(response.status).toBe(400)
    expect(await response.json()).toEqual({ error: ERROR_CODES.invalidBody })
  })

  it("writes neither the change nor the audit when another save won the race", async () => {
    await seedMenu()
    const profiles = createProfileRepository(createDatabase(env.DB))
    const { version: _, ...fields } = EDIT
    const audit = buildAuditLogRow(
      { action: AUDIT_ACTION.profileUpdated },
      { id: crypto.randomUUID(), occurredAt: Date.now() },
    )

    const updated = await profiles.updateWithAudit(
      { ...fields, expectedVersion: SEEDED_VERSION + 1, updatedAt: Date.now() },
      audit,
    )

    expect(updated).toBeUndefined()
    expect((await profiles.find())?.ticketFooter).toBeNull()
    expect(await auditRows(AUDIT_ACTION.profileUpdated)).toEqual([])
  })
})
