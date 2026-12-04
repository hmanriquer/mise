import { CHANNEL, type NewVariantPrices } from "@workspace/contracts"
import type { variant, variantPrice } from "@workspace/db"

type VariantInsert = typeof variant.$inferInsert
type PriceInsert = typeof variantPrice.$inferInsert

export type NewVariantIdentity = Pick<VariantInsert, "id" | "productId" | "label" | "sortOrder">

// Estimated cost stays NULL (unknown) until the owner enters it.
export function toNewVariantRow(identity: NewVariantIdentity, editedAt: number): VariantInsert {
  return {
    ...identity,
    estimatedCostCents: null,
    costSource: null,
    createdAt: editedAt,
    updatedAt: editedAt,
  }
}

// Without a DiDi Food price, DiDi gets a placeholder equal to the counter price, as seeded.
export function toNewPriceRows(
  variantId: string,
  prices: NewVariantPrices,
  editedAt: number,
): PriceInsert[] {
  const didiFoodCents = prices[CHANNEL.didiFood]
  return [
    {
      variantId,
      channel: CHANNEL.counter,
      priceCents: prices[CHANNEL.counter],
      isPlaceholder: false,
      updatedAt: editedAt,
    },
    {
      variantId,
      channel: CHANNEL.didiFood,
      priceCents: didiFoodCents ?? prices[CHANNEL.counter],
      isPlaceholder: didiFoodCents === undefined,
      updatedAt: editedAt,
    },
  ]
}
