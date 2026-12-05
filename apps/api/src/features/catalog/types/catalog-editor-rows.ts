import type { category, product, variant } from "@workspace/db"
import type { CatalogRows, CategoryRow, ProductRow, VariantRow } from "./catalog-rows"

export type EditorCategoryRow = CategoryRow &
  Pick<typeof category.$inferSelect, "version" | "isActive">
export type EditorProductRow = ProductRow &
  Pick<typeof product.$inferSelect, "version" | "isActive">
export type EditorVariantRow = VariantRow & Pick<typeof variant.$inferSelect, "version">

// The same lists as CatalogRows, with every row that is not archived (inactive ones too) and
// the version an edit must send back.
export type CatalogEditorRows = Omit<CatalogRows, "categories" | "products" | "variants"> & {
  categories: EditorCategoryRow[]
  products: EditorProductRow[]
  variants: EditorVariantRow[]
}
