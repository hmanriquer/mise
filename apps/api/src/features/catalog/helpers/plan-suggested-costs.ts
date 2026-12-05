import { type AcceptCostSuggestionsRequest, COST_SOURCE } from "@workspace/contracts"
import type { CurrentVariant, VariantEditPlan } from "../types/variant-edit"
import { costAudit, isSameCost } from "./cost-audit"

export type AcceptedCost = AcceptCostSuggestionsRequest["items"][number]

// Expects every item to name a current variant at its current version. An accepted cost
// is `suggested`, whatever cost (manual or none) it replaces.
export function planSuggestedCosts(
  current: readonly CurrentVariant[],
  items: readonly AcceptedCost[],
): VariantEditPlan {
  const byId = new Map(current.map((variant) => [variant.id, variant]))
  const plan: VariantEditPlan = { variantUpdates: [], priceUpserts: [], audits: [] }
  for (const item of items) {
    const variant = byId.get(item.variantId)
    if (!variant) {
      continue
    }
    const cost = { estimatedCostCents: item.costCents, costSource: COST_SOURCE.suggested }
    plan.variantUpdates.push({ id: variant.id, expectedVersion: item.version, cost })
    if (!isSameCost(variant, cost)) {
      plan.audits.push(costAudit(variant, cost))
    }
  }
  return plan
}
