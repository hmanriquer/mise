import type { Channel, CostSource } from "@workspace/contracts"
import type { AuditEntry } from "../../shared"

export type CurrentPrice = { channel: Channel; priceCents: number; isPlaceholder: boolean }

export type VariantCost = { estimatedCostCents: number | null; costSource: CostSource | null }

// A variant as one save finds it: what the edit is checked and audited against.
export type CurrentVariant = VariantCost & {
  id: string
  version: number
  prices: CurrentPrice[]
}

// Every edited variant gets a new version, and a new cost only when the edit sets one.
export type VariantUpdate = { id: string; expectedVersion: number; cost?: VariantCost }

export type PriceUpsert = CurrentPrice & { variantId: string }

export type VariantEditPlan = {
  variantUpdates: VariantUpdate[]
  priceUpserts: PriceUpsert[]
  audits: AuditEntry[]
}

// What every all-or-nothing variant save is checked against: the variant and its version.
export type VersionedEdit = { variantId: string; version: number }

export type VariantEditPlanner<Edit extends VersionedEdit> = (
  current: readonly CurrentVariant[],
  edits: readonly Edit[],
) => VariantEditPlan
