import {
  asc,
  type Database,
  isNull,
  optionGroup,
  optionValue,
  variantOptionValue,
  variantPrice,
} from "@workspace/db"

// The option and price rows both catalog reads (devices' and the owner's editor) share.
// Unarchived option rows only; links and prices unfiltered, dropped with their parent.

export function selectOptionGroups(db: Database) {
  return db
    .select({
      id: optionGroup.id,
      productId: optionGroup.productId,
      name: optionGroup.name,
      sortOrder: optionGroup.sortOrder,
    })
    .from(optionGroup)
    .where(isNull(optionGroup.archivedAt))
    .orderBy(asc(optionGroup.sortOrder), asc(optionGroup.id))
}

export function selectOptionValues(db: Database) {
  return db
    .select({
      id: optionValue.id,
      optionGroupId: optionValue.optionGroupId,
      name: optionValue.name,
      sortOrder: optionValue.sortOrder,
    })
    .from(optionValue)
    .where(isNull(optionValue.archivedAt))
    .orderBy(asc(optionValue.sortOrder), asc(optionValue.id))
}

export function selectVariantOptionValues(db: Database) {
  return db.select().from(variantOptionValue)
}

export function selectVariantPrices(db: Database) {
  return db
    .select({
      variantId: variantPrice.variantId,
      channel: variantPrice.channel,
      priceCents: variantPrice.priceCents,
      isPlaceholder: variantPrice.isPlaceholder,
    })
    .from(variantPrice)
    .orderBy(asc(variantPrice.channel))
}
