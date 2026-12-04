import { AUDIT_ACTION, CHANNEL, COST_SOURCE } from "@workspace/contracts"
import { describe, expect, it } from "vitest"
import { VARIANT_ENTITY_TYPE } from "../constants/catalog-edit"
import { findStaleVariantIds, planVariantEdits } from "../helpers/plan-variant-edits"
import type { CurrentVariant } from "../types/variant-edit"

const VARIANT_ID = "banderilla-coreana-queso"
const VERSION = 3
const SEEDED_PRICE = 5500
const NEW_PRICE = 6000
const DIDI_PRICE = 6500
const COST = 2100

function seededVariant(overrides: Partial<CurrentVariant> = {}): CurrentVariant {
  return {
    id: VARIANT_ID,
    version: VERSION,
    estimatedCostCents: null,
    costSource: null,
    prices: [
      { channel: CHANNEL.counter, priceCents: SEEDED_PRICE, isPlaceholder: false },
      { channel: CHANNEL.didiFood, priceCents: SEEDED_PRICE, isPlaceholder: true },
    ],
    ...overrides,
  }
}

const edit = { variantId: VARIANT_ID, version: VERSION }

describe("findStaleVariantIds", () => {
  it("lists every edit whose version is not the stored one", () => {
    const other = seededVariant({ id: "refresco", version: 1 })

    const staleIds = findStaleVariantIds(
      [seededVariant(), other],
      [edit, { variantId: "refresco", version: 2 }],
    )

    expect(staleIds).toEqual(["refresco"])
  })
})

describe("planVariantEdits", () => {
  it("confirms a DiDi Food price: no longer a placeholder, audited with old and new", () => {
    const plan = planVariantEdits([seededVariant()], [{ ...edit, didi_food: DIDI_PRICE }])

    expect(plan.variantUpdates).toEqual([{ id: VARIANT_ID, expectedVersion: VERSION }])
    expect(plan.priceUpserts).toEqual([
      {
        variantId: VARIANT_ID,
        channel: CHANNEL.didiFood,
        priceCents: DIDI_PRICE,
        isPlaceholder: false,
      },
    ])
    expect(plan.audits).toEqual([
      {
        action: AUDIT_ACTION.catalogPriceChanged,
        entityType: VARIANT_ENTITY_TYPE,
        entityId: VARIANT_ID,
        details: {
          channel: CHANNEL.didiFood,
          oldPriceCents: SEEDED_PRICE,
          newPriceCents: DIDI_PRICE,
          oldIsPlaceholder: true,
          newIsPlaceholder: false,
        },
      },
    ])
  })

  it("keeps a placeholder DiDi Food price equal to a new counter price", () => {
    const plan = planVariantEdits([seededVariant()], [{ ...edit, counter: NEW_PRICE }])

    expect(plan.priceUpserts).toEqual([
      {
        variantId: VARIANT_ID,
        channel: CHANNEL.counter,
        priceCents: NEW_PRICE,
        isPlaceholder: false,
      },
      {
        variantId: VARIANT_ID,
        channel: CHANNEL.didiFood,
        priceCents: NEW_PRICE,
        isPlaceholder: true,
      },
    ])
    expect(plan.audits).toHaveLength(2)
  })

  it("leaves a confirmed DiDi Food price alone when only the counter price changes", () => {
    const confirmed = seededVariant({
      prices: [
        { channel: CHANNEL.counter, priceCents: SEEDED_PRICE, isPlaceholder: false },
        { channel: CHANNEL.didiFood, priceCents: DIDI_PRICE, isPlaceholder: false },
      ],
    })

    const plan = planVariantEdits([confirmed], [{ ...edit, counter: NEW_PRICE }])

    expect(plan.priceUpserts.map((price) => price.channel)).toEqual([CHANNEL.counter])
  })

  it("adds a price for a channel the variant was not sold on, with no old price", () => {
    const counterOnly = seededVariant({ prices: [] })

    const plan = planVariantEdits([counterOnly], [{ ...edit, didi_food: DIDI_PRICE }])

    expect(plan.audits[0]?.details).toMatchObject({ oldPriceCents: null, oldIsPlaceholder: null })
  })

  it("does not audit a price saved unchanged", () => {
    const plan = planVariantEdits([seededVariant()], [{ ...edit, counter: SEEDED_PRICE }])

    expect(plan.audits).toEqual([])
    expect(plan.variantUpdates).toHaveLength(1)
  })

  it("sets a manual cost and audits the old and new cost", () => {
    const plan = planVariantEdits([seededVariant()], [{ ...edit, costCents: COST }])

    expect(plan.variantUpdates).toEqual([
      {
        id: VARIANT_ID,
        expectedVersion: VERSION,
        cost: { estimatedCostCents: COST, costSource: COST_SOURCE.manual },
      },
    ])
    expect(plan.audits).toEqual([
      {
        action: AUDIT_ACTION.catalogCostChanged,
        entityType: VARIANT_ENTITY_TYPE,
        entityId: VARIANT_ID,
        details: {
          oldCostCents: null,
          newCostCents: COST,
          oldCostSource: null,
          newCostSource: COST_SOURCE.manual,
        },
      },
    ])
  })

  it("clears a known cost and its source with null", () => {
    const known = seededVariant({ estimatedCostCents: COST, costSource: COST_SOURCE.suggested })

    const plan = planVariantEdits([known], [{ ...edit, costCents: null }])

    expect(plan.variantUpdates[0]?.cost).toEqual({ estimatedCostCents: null, costSource: null })
    expect(plan.audits[0]?.details).toMatchObject({ oldCostCents: COST, newCostCents: null })
  })
})
