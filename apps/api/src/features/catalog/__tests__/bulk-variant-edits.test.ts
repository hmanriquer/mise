import {
  AUDIT_ACTION,
  bulkVariantEditResponseSchema,
  CHANNEL,
  COST_SOURCE,
  PRODUCT_VARIANTS_PATH,
  VARIANT_PRICES_PATH,
} from "@workspace/contracts"
import { describe, expect, it } from "vitest"
import { auditRows } from "../../shared/__tests__/support/audit-rows"
import type { OwnerClient } from "../../shared/__tests__/support/owner-client"
import {
  BANDERILLA_ID,
  BANDERILLA_VARIANTS,
  COREANA_QUESO_ID,
  catalogUrl,
  REFRESCO_ID,
  readCatalog,
  SEEDED_VERSION,
  seededEditor,
  variantsOf,
} from "./support/catalog-editor"

const DIDI_MARKUP_CENTS = 1000
const COST = 1500
const BULK_URL = catalogUrl(PRODUCT_VARIANTS_PATH, BANDERILLA_ID)

// The owner types the real DiDi Food list for the whole Banderilla matrix.
async function didiMatrix(owner: OwnerClient, version = SEEDED_VERSION) {
  const { catalog } = await readCatalog(owner)
  return variantsOf(catalog, BANDERILLA_ID).map((variant) => ({
    variantId: variant.id,
    version,
    [CHANNEL.didiFood]: (variant.prices[CHANNEL.counter] ?? 0) + DIDI_MARKUP_CENTS,
    costCents: COST,
  }))
}

describe("PUT /api/v1/products/:id/variants", () => {
  it("saves all 20 Banderilla DiDi Food prices in one request and clears every placeholder", async () => {
    const owner = await seededEditor()
    const variants = await didiMatrix(owner)

    const response = await owner.request(BULK_URL, { method: "PUT", body: { variants } })
    const saved = bulkVariantEditResponseSchema.parse(await response.json())
    const edited = variantsOf((await readCatalog(owner)).catalog, BANDERILLA_ID)

    expect(response.status).toBe(200)
    expect(saved.variants).toHaveLength(BANDERILLA_VARIANTS)
    expect(saved.variants.every((variant) => variant.version === SEEDED_VERSION + 1)).toBe(true)
    for (const variant of edited) {
      expect(variant.placeholderPrices).toEqual([])
      expect(variant.prices[CHANNEL.didiFood]).toBe(
        (variant.prices[CHANNEL.counter] ?? 0) + DIDI_MARKUP_CENTS,
      )
      expect(variant).toMatchObject({ estimatedCostCents: COST, costSource: COST_SOURCE.manual })
    }
    expect(await auditRows(AUDIT_ACTION.catalogPriceChanged)).toHaveLength(BANDERILLA_VARIANTS)
    expect(await auditRows(AUDIT_ACTION.catalogCostChanged)).toHaveLength(BANDERILLA_VARIANTS)
  })

  it("rejects the whole save with 409 when one variant is stale, listing only that one", async () => {
    const owner = await seededEditor()
    const variants = await didiMatrix(owner)
    await owner.request(catalogUrl(VARIANT_PRICES_PATH, COREANA_QUESO_ID), {
      method: "PUT",
      body: { version: SEEDED_VERSION, [CHANNEL.counter]: 6000 },
    })

    const response = await owner.request(BULK_URL, { method: "PUT", body: { variants } })
    const edited = variantsOf((await readCatalog(owner)).catalog, BANDERILLA_ID)

    expect(response.status).toBe(409)
    expect(await response.json()).toMatchObject({ staleIds: [COREANA_QUESO_ID] })
    expect(edited.filter((variant) => variant.placeholderPrices.length === 0)).toEqual([])
    expect(await auditRows(AUDIT_ACTION.catalogCostChanged)).toEqual([])
  })

  it("answers 409 to the second of two tabs saving the same matrix", async () => {
    const owner = await seededEditor()
    const variants = await didiMatrix(owner)
    await owner.request(BULK_URL, { method: "PUT", body: { variants } })

    const second = await owner.request(BULK_URL, { method: "PUT", body: { variants } })
    const body = (await second.json()) as { staleIds: string[] }

    expect(second.status).toBe(409)
    expect(body.staleIds).toHaveLength(BANDERILLA_VARIANTS)
  })

  it("answers 404 when a variant belongs to another product", async () => {
    const owner = await seededEditor()

    const response = await owner.request(BULK_URL, {
      method: "PUT",
      body: { variants: [{ variantId: REFRESCO_ID, version: SEEDED_VERSION, costCents: COST }] },
    })

    expect(response.status).toBe(404)
  })
})
