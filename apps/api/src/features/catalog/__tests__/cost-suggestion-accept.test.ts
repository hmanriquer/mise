import {
  AUDIT_ACTION,
  CATALOG_ERROR,
  COST_SOURCE,
  COST_SUGGESTION_STATUS,
  REPORT_PERIOD,
  VARIANT_COST_PATH,
} from "@workspace/contracts"
import { describe, expect, it } from "vitest"
import { auditRows } from "../../shared/__tests__/support/audit-rows"
import { createOwnerClient, type OwnerClient } from "../../shared/__tests__/support/owner-client"
import { fetchSummary } from "../../shared/__tests__/support/report-client"
import { startSyncSession } from "../../shared/__tests__/support/sync-session"
import { catalogUrl, READ_CATALOG_URL, REFRESCO_ID, SEEDED_VERSION } from "./support/catalog-editor"
import {
  ACCEPT_URL,
  fetchSuggestions,
  insertExpense,
  insertSales,
  SENCILLA_QUESO_ID,
  SENCILLA_QUESO_PRICE_CENTS,
  storedCost,
} from "./support/cost-suggestion-sales"

const SUGGESTED_CENTS = 1000
const MANUAL_CENTS = 900
const SENCILLA = {
  variantId: SENCILLA_QUESO_ID,
  version: SEEDED_VERSION,
  costCents: SUGGESTED_CENTS,
}
const REFRESCO = { variantId: REFRESCO_ID, version: SEEDED_VERSION, costCents: 750 }

function accept(owner: OwnerClient, items: unknown[]) {
  return owner.request(ACCEPT_URL, { body: { items } })
}

async function catalogEtag(owner: OwnerClient) {
  return (await owner.request(READ_CATALOG_URL)).headers.get("etag")
}

async function setManualCost(owner: OwnerClient, variantId: string) {
  await owner.request(catalogUrl(VARIANT_COST_PATH, variantId), {
    method: "PUT",
    body: { version: SEEDED_VERSION, costCents: MANUAL_CENTS },
  })
}

describe("POST /api/v1/catalog/cost-suggestions/accept", () => {
  it("saves a suggested cost, audits old and new and moves the catalog ETag", async () => {
    const { client } = await startSyncSession()
    const etagBefore = await catalogEtag(client)

    const response = await accept(client, [SENCILLA])

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({
      variants: [{ id: SENCILLA_QUESO_ID, version: SEEDED_VERSION + 1 }],
    })
    expect(await storedCost(SENCILLA_QUESO_ID)).toEqual({
      estimated_cost_cents: SUGGESTED_CENTS,
      cost_source: COST_SOURCE.suggested,
    })
    expect(await catalogEtag(client)).not.toBe(etagBefore)
    expect(await auditRows(AUDIT_ACTION.catalogCostChanged)).toEqual([
      {
        entityId: SENCILLA_QUESO_ID,
        details: {
          oldCostCents: null,
          newCostCents: SUGGESTED_CENTS,
          oldCostSource: null,
          newCostSource: COST_SOURCE.suggested,
        },
      },
    ])
  })

  it("replaces a manual cost only when the owner sends it", async () => {
    const { client } = await startSyncSession()
    await setManualCost(client, REFRESCO_ID)

    await accept(client, [SENCILLA])
    const untouched = await storedCost(REFRESCO_ID)
    await accept(client, [{ ...REFRESCO, version: SEEDED_VERSION + 1 }])

    expect(untouched).toEqual({
      estimated_cost_cents: MANUAL_CENTS,
      cost_source: COST_SOURCE.manual,
    })
    expect(await storedCost(REFRESCO_ID)).toEqual({
      estimated_cost_cents: REFRESCO.costCents,
      cost_source: COST_SOURCE.suggested,
    })
  })

  it("answers 409 to a stale version and writes nothing", async () => {
    const { client } = await startSyncSession()
    await setManualCost(client, REFRESCO_ID)

    const response = await accept(client, [SENCILLA, REFRESCO])

    expect(response.status).toBe(409)
    expect(await response.json()).toEqual({
      error: CATALOG_ERROR.staleVersion,
      staleIds: [REFRESCO_ID],
    })
    expect(await storedCost(SENCILLA_QUESO_ID)).toEqual({
      estimated_cost_cents: null,
      cost_source: null,
    })
    expect(await auditRows(AUDIT_ACTION.catalogCostChanged)).toHaveLength(1)
  })

  it("answers 404 to an unknown variant", async () => {
    const { client } = await startSyncSession()

    const response = await accept(client, [SENCILLA, { ...REFRESCO, variantId: "horchata" }])

    expect(response.status).toBe(404)
    expect(await storedCost(SENCILLA_QUESO_ID)).toMatchObject({ cost_source: null })
  })

  it("raises the report's cost coverage by the sales of the accepted variant", async () => {
    const { client, deviceId } = await startSyncSession()
    const range = { from: "2026-11-01", to: "2026-11-10" }
    await insertSales(deviceId, {
      tag: "sencilla",
      range,
      ordersPerDay: 5,
      variantId: SENCILLA_QUESO_ID,
      unitPriceCents: SENCILLA_QUESO_PRICE_CENTS,
    })
    await insertSales(deviceId, {
      tag: "refresco",
      range,
      ordersPerDay: 5,
      variantId: REFRESCO_ID,
      unitPriceCents: 3000,
      firstFolioSeq: 5,
    })
    await insertExpense("2026-11-02", 50_000)
    const before = await fetchSummary(client, REPORT_PERIOD.month, range.from)
    const suggestions = await fetchSuggestions(client, range)
    if (suggestions.status !== COST_SUGGESTION_STATUS.ready) {
      throw new Error("expected suggestions")
    }
    const sencilla = suggestions.suggestions.find((row) => row.variantId === SENCILLA_QUESO_ID)

    await accept(client, [
      {
        variantId: SENCILLA_QUESO_ID,
        version: sencilla?.version,
        costCents: sencilla?.suggestedCostCents,
      },
    ])
    const after = await fetchSummary(client, REPORT_PERIOD.month, range.from)

    expect(before.costCoverage).toMatchObject({ coveredSalesCents: 0, coveredPct: 0 })
    expect(after.costCoverage).toMatchObject({
      coveredSalesCents: 50 * SENCILLA_QUESO_PRICE_CENTS,
      uncoveredSalesCents: 50 * 3000,
    })
  })

  it("answers 401 without a session", async () => {
    const response = await accept(createOwnerClient(), [SENCILLA])

    expect(response.status).toBe(401)
  })

  it.each([
    ["no items", []],
    ["a repeated variant", [SENCILLA, SENCILLA]],
    ["a negative cost", [{ ...SENCILLA, costCents: -1 }]],
    ["no version", [{ variantId: SENCILLA_QUESO_ID, costCents: SUGGESTED_CENTS }]],
  ])("answers 400 to %s", async (_, items) => {
    const { client } = await startSyncSession()

    const response = await accept(client, items)

    expect(response.status).toBe(400)
    expect(await storedCost(SENCILLA_QUESO_ID)).toMatchObject({ cost_source: null })
  })
})
