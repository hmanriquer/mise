import type {
  category,
  optionGroup,
  optionValue,
  product,
  variant,
  variantOptionValue,
  variantPrice,
} from "@workspace/db"

export type CategoryRow = Pick<typeof category.$inferSelect, "id" | "name" | "sortOrder">
export type ProductRow = Pick<
  typeof product.$inferSelect,
  "id" | "categoryId" | "name" | "sortOrder"
>
export type OptionGroupRow = Pick<
  typeof optionGroup.$inferSelect,
  "id" | "productId" | "name" | "sortOrder"
>
export type OptionValueRow = Pick<
  typeof optionValue.$inferSelect,
  "id" | "optionGroupId" | "name" | "sortOrder"
>
export type VariantRow = Pick<
  typeof variant.$inferSelect,
  "id" | "productId" | "label" | "sortOrder" | "estimatedCostCents" | "costSource"
>
export type VariantOptionValueRow = typeof variantOptionValue.$inferSelect
export type VariantPriceRow = Pick<
  typeof variantPrice.$inferSelect,
  "variantId" | "channel" | "priceCents" | "isPlaceholder"
>

// Each list holds only rows that are visible on their own (active, not archived), in sort
// order. Links and prices are unfiltered: a row whose parent is hidden is dropped when mapped.
export type CatalogRows = {
  categories: CategoryRow[]
  products: ProductRow[]
  optionGroups: OptionGroupRow[]
  optionValues: OptionValueRow[]
  variants: VariantRow[]
  variantOptionValues: VariantOptionValueRow[]
  variantPrices: VariantPriceRow[]
}

// Cheap facts that change whenever the catalog does: any edit bumps `updated_at`, and
// archiving or deactivating a row changes `lastArchivedAt` or `visibleRows`. Zero when unset.
export type CatalogStamp = {
  lastUpdatedAt: number
  lastArchivedAt: number
  visibleRows: number
}
