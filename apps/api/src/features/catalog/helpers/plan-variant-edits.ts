import {
  AUDIT_ACTION,
  CHANNEL,
  type Channel,
  COST_SOURCE,
  enumValues,
  type VariantEdit,
} from "@workspace/contracts"
import type { AuditEntry } from "../../shared"
import { VARIANT_ENTITY_TYPE } from "../constants/catalog-edit"
import type {
  CurrentPrice,
  CurrentVariant,
  PriceUpsert,
  VariantCost,
  VariantEditPlan,
} from "../types/variant-edit"

const CHANNELS = enumValues(CHANNEL)

export function findStaleVariantIds(
  current: readonly CurrentVariant[],
  edits: readonly VariantEdit[],
): string[] {
  const versions = new Map(current.map((variant) => [variant.id, variant.version]))
  return edits
    .filter((edit) => versions.get(edit.variantId) !== edit.version)
    .map((edit) => edit.variantId)
}

function priceOn(variant: CurrentVariant, channel: Channel): CurrentPrice | undefined {
  return variant.prices.find((price) => price.channel === channel)
}

// A DiDi Food placeholder mirrors the counter price until the owner confirms the real one.
function placeholderFollowingCounter(variant: CurrentVariant, edit: VariantEdit) {
  const isPlaceholder = priceOn(variant, CHANNEL.didiFood)?.isPlaceholder === true
  return isPlaceholder ? edit.counter : undefined
}

function newPrice(
  variant: CurrentVariant,
  edit: VariantEdit,
  channel: Channel,
): CurrentPrice | undefined {
  const priceCents = edit[channel]
  if (priceCents !== undefined) {
    return { channel, priceCents, isPlaceholder: false }
  }
  const placeholderCents = placeholderFollowingCounter(variant, edit)
  if (channel === CHANNEL.didiFood && placeholderCents !== undefined) {
    return { channel, priceCents: placeholderCents, isPlaceholder: true }
  }
  return undefined
}

function priceAudit(variantId: string, old: CurrentPrice | undefined, next: CurrentPrice) {
  return {
    action: AUDIT_ACTION.catalogPriceChanged,
    entityType: VARIANT_ENTITY_TYPE,
    entityId: variantId,
    details: {
      channel: next.channel,
      oldPriceCents: old?.priceCents ?? null,
      newPriceCents: next.priceCents,
      oldIsPlaceholder: old?.isPlaceholder ?? null,
      newIsPlaceholder: next.isPlaceholder,
    },
  }
}

function isSamePrice(old: CurrentPrice | undefined, next: CurrentPrice): boolean {
  return old?.priceCents === next.priceCents && old.isPlaceholder === next.isPlaceholder
}

function costAudit(variant: CurrentVariant, next: VariantCost): AuditEntry {
  return {
    action: AUDIT_ACTION.catalogCostChanged,
    entityType: VARIANT_ENTITY_TYPE,
    entityId: variant.id,
    details: {
      oldCostCents: variant.estimatedCostCents,
      newCostCents: next.estimatedCostCents,
      oldCostSource: variant.costSource,
      newCostSource: next.costSource,
    },
  }
}

function isSameCost(variant: CurrentVariant, next: VariantCost): boolean {
  return (
    variant.estimatedCostCents === next.estimatedCostCents && variant.costSource === next.costSource
  )
}

// A cost the owner types is manual; NULL means unknown again, so it has no source.
function toManualCost(costCents: number | null): VariantCost {
  return {
    estimatedCostCents: costCents,
    costSource: costCents === null ? null : COST_SOURCE.manual,
  }
}

function planOne(variant: CurrentVariant, edit: VariantEdit, plan: VariantEditPlan): void {
  const cost = edit.costCents === undefined ? undefined : toManualCost(edit.costCents)
  plan.variantUpdates.push({ id: variant.id, expectedVersion: edit.version, ...(cost && { cost }) })
  if (cost && !isSameCost(variant, cost)) {
    plan.audits.push(costAudit(variant, cost))
  }
  for (const channel of CHANNELS) {
    const next = newPrice(variant, edit, channel)
    if (!next) {
      continue
    }
    const upsert: PriceUpsert = { variantId: variant.id, ...next }
    plan.priceUpserts.push(upsert)
    const old = priceOn(variant, channel)
    if (!isSamePrice(old, next)) {
      plan.audits.push(priceAudit(variant.id, old, next))
    }
  }
}

// Expects every edit to name a current variant at its current version.
export function planVariantEdits(
  current: readonly CurrentVariant[],
  edits: readonly VariantEdit[],
): VariantEditPlan {
  const byId = new Map(current.map((variant) => [variant.id, variant]))
  const plan: VariantEditPlan = { variantUpdates: [], priceUpserts: [], audits: [] }
  for (const edit of edits) {
    const variant = byId.get(edit.variantId)
    if (variant) {
      planOne(variant, edit, plan)
    }
  }
  return plan
}
