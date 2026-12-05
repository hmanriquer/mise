import { env } from "cloudflare:workers"
import {
  AUDIT_ACTION,
  CHANNEL,
  COST_SOURCE,
  VARIANT_COST_PATH,
  VARIANT_PRICES_PATH,
} from "@workspace/contracts"
import { describe, expect, it } from "vitest"
import { auditRows } from "../../shared/__tests__/support/audit-rows"
import { COREANA_QUESO, orderEvent } from "../../shared/__tests__/support/sync-events"
import { startSyncSession, syncResults } from "../../shared/__tests__/support/sync-session"
import {
  BANDERILLA_ID,
  COREANA_QUESO_ID,
  catalogUrl,
  readCatalog,
  SEEDED_VERSION,
  seededEditor,
  variantsOf,
} from "./support/catalog-editor"

const NEW_COUNTER_PRICE = 6000
const DIDI_PRICE = 6500
const COST = 2100

function coreanaQueso(catalog: Awaited<ReturnType<typeof readCatalog>>["catalog"]) {
  return variantsOf(catalog, BANDERILLA_ID).find(({ id }) => id === COREANA_QUESO_ID)
}

describe("PUT /api/v1/variants/:id/prices", () => {
  it("confirms a DiDi Food price, clears its placeholder and audits old and new", async () => {
    const owner = await seededEditor()

    const response = await owner.request(catalogUrl(VARIANT_PRICES_PATH, COREANA_QUESO_ID), {
      method: "PUT",
      body: { version: SEEDED_VERSION, [CHANNEL.didiFood]: DIDI_PRICE },
    })
    const variant = coreanaQueso((await readCatalog(owner)).catalog)

    expect(await response.json()).toEqual({ id: COREANA_QUESO_ID, version: SEEDED_VERSION + 1 })
    expect(variant?.prices).toEqual({
      [CHANNEL.counter]: COREANA_QUESO.counterPriceCents,
      [CHANNEL.didiFood]: DIDI_PRICE,
    })
    expect(variant?.placeholderPrices).toEqual([])
    expect(await auditRows(AUDIT_ACTION.catalogPriceChanged)).toEqual([
      {
        entityId: COREANA_QUESO_ID,
        details: {
          channel: CHANNEL.didiFood,
          oldPriceCents: COREANA_QUESO.counterPriceCents,
          newPriceCents: DIDI_PRICE,
          oldIsPlaceholder: true,
          newIsPlaceholder: false,
        },
      },
    ])
  })

  it("keeps a placeholder DiDi Food price equal to a new counter price", async () => {
    const owner = await seededEditor()

    await owner.request(catalogUrl(VARIANT_PRICES_PATH, COREANA_QUESO_ID), {
      method: "PUT",
      body: { version: SEEDED_VERSION, [CHANNEL.counter]: NEW_COUNTER_PRICE },
    })
    const variant = coreanaQueso((await readCatalog(owner)).catalog)

    expect(variant?.prices).toEqual({
      [CHANNEL.counter]: NEW_COUNTER_PRICE,
      [CHANNEL.didiFood]: NEW_COUNTER_PRICE,
    })
    expect(variant?.placeholderPrices).toEqual([CHANNEL.didiFood])
  })

  it("leaves a past order at the price it was sold at", async () => {
    const { client, deviceId } = await startSyncSession()
    const sale = await orderEvent({ deviceId, folioSeq: 1 })
    await syncResults(client, [sale])

    await client.request(catalogUrl(VARIANT_PRICES_PATH, COREANA_QUESO_ID), {
      method: "PUT",
      body: { version: SEEDED_VERSION, [CHANNEL.counter]: NEW_COUNTER_PRICE },
    })
    const sold = await env.DB.prepare(
      "SELECT unit_price_cents FROM order_item WHERE order_id = ? AND variant_id = ?",
    )
      .bind(sale.id, COREANA_QUESO_ID)
      .first<{ unit_price_cents: number }>()

    expect(sold?.unit_price_cents).toBe(COREANA_QUESO.counterPriceCents)
    expect(coreanaQueso((await readCatalog(client)).catalog)?.prices[CHANNEL.counter]).toBe(
      NEW_COUNTER_PRICE,
    )
  })

  it("answers 409 to the second save from the same version", async () => {
    const owner = await seededEditor()
    const url = catalogUrl(VARIANT_PRICES_PATH, COREANA_QUESO_ID)
    const body = { version: SEEDED_VERSION, [CHANNEL.counter]: NEW_COUNTER_PRICE }
    await owner.request(url, { method: "PUT", body })

    const second = await owner.request(url, { method: "PUT", body })

    expect(second.status).toBe(409)
    expect(await second.json()).toMatchObject({ staleIds: [COREANA_QUESO_ID] })
  })
})

describe("PUT /api/v1/variants/:id/cost", () => {
  it("sets a manual cost and audits the old and new cost", async () => {
    const owner = await seededEditor()

    await owner.request(catalogUrl(VARIANT_COST_PATH, COREANA_QUESO_ID), {
      method: "PUT",
      body: { version: SEEDED_VERSION, costCents: COST },
    })
    const variant = coreanaQueso((await readCatalog(owner)).catalog)

    expect(variant).toMatchObject({ estimatedCostCents: COST, costSource: COST_SOURCE.manual })
    expect(await auditRows(AUDIT_ACTION.catalogCostChanged)).toEqual([
      {
        entityId: COREANA_QUESO_ID,
        details: {
          oldCostCents: null,
          newCostCents: COST,
          oldCostSource: null,
          newCostSource: COST_SOURCE.manual,
        },
      },
    ])
  })

  it("clears the cost and its source with null", async () => {
    const owner = await seededEditor()
    const url = catalogUrl(VARIANT_COST_PATH, COREANA_QUESO_ID)
    await owner.request(url, { method: "PUT", body: { version: SEEDED_VERSION, costCents: COST } })

    await owner.request(url, {
      method: "PUT",
      body: { version: SEEDED_VERSION + 1, costCents: null },
    })
    const variant = coreanaQueso((await readCatalog(owner)).catalog)

    expect(variant).toMatchObject({ estimatedCostCents: null, costSource: null })
    expect(await auditRows(AUDIT_ACTION.catalogCostChanged)).toHaveLength(2)
  })

  it("answers 404 for an unknown variant", async () => {
    const owner = await seededEditor()

    const response = await owner.request(catalogUrl(VARIANT_COST_PATH, "tacos-pastor"), {
      method: "PUT",
      body: { version: SEEDED_VERSION, costCents: COST },
    })

    expect(response.status).toBe(404)
  })
})
