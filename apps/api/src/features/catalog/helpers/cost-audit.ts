import { AUDIT_ACTION } from "@workspace/contracts"
import type { AuditEntry } from "../../shared"
import { VARIANT_ENTITY_TYPE } from "../constants/catalog-edit"
import type { CurrentVariant, VariantCost } from "../types/variant-edit"

// Every cost change, typed or accepted from a suggestion, is audited with old and new.
export function costAudit(variant: CurrentVariant, next: VariantCost): AuditEntry {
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

export function isSameCost(variant: CurrentVariant, next: VariantCost): boolean {
  return (
    variant.estimatedCostCents === next.estimatedCostCents && variant.costSource === next.costSource
  )
}
