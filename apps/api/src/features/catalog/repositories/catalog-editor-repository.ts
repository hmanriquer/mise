import { asc, category, type Database, isNull, product, variant } from "@workspace/db"
import type { CatalogEditorRows } from "../types/catalog-editor-rows"
import {
  selectOptionGroups,
  selectOptionValues,
  selectVariantOptionValues,
  selectVariantPrices,
} from "./catalog-row-queries"

// The owner's Catálogo: inactive rows stay editable, archived ones are gone.
export function createCatalogEditorRepository(db: Database) {
  return {
    // One batch: a single round trip and one consistent read.
    async readRows(): Promise<CatalogEditorRows> {
      const [
        categories,
        products,
        optionGroups,
        optionValues,
        variants,
        variantOptionValues,
        variantPrices,
      ] = await db.batch([
        db
          .select({
            id: category.id,
            name: category.name,
            sortOrder: category.sortOrder,
            isActive: category.isActive,
            version: category.version,
          })
          .from(category)
          .where(isNull(category.archivedAt))
          .orderBy(asc(category.sortOrder), asc(category.id)),
        db
          .select({
            id: product.id,
            categoryId: product.categoryId,
            name: product.name,
            sortOrder: product.sortOrder,
            isActive: product.isActive,
            version: product.version,
          })
          .from(product)
          .where(isNull(product.archivedAt))
          .orderBy(asc(product.sortOrder), asc(product.id)),
        selectOptionGroups(db),
        selectOptionValues(db),
        db
          .select({
            id: variant.id,
            productId: variant.productId,
            label: variant.label,
            sortOrder: variant.sortOrder,
            estimatedCostCents: variant.estimatedCostCents,
            costSource: variant.costSource,
            version: variant.version,
          })
          .from(variant)
          .where(isNull(variant.archivedAt))
          .orderBy(asc(variant.sortOrder), asc(variant.id)),
        selectVariantOptionValues(db),
        selectVariantPrices(db),
      ])
      return {
        categories,
        products,
        optionGroups,
        optionValues,
        variants,
        variantOptionValues,
        variantPrices,
      }
    },
  }
}

export type CatalogEditorRepository = ReturnType<typeof createCatalogEditorRepository>
