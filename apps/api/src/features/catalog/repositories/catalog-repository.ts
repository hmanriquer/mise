import { and, asc, category, type Database, eq, isNull, product, variant } from "@workspace/db"
import type { CatalogRows, CatalogStamp } from "../types/catalog-rows"
import {
  selectOptionGroups,
  selectOptionValues,
  selectVariantOptionValues,
  selectVariantPrices,
} from "./catalog-row-queries"
import { EMPTY_CATALOG_STAMP, selectCatalogStamp } from "./catalog-stamp-query"

export type CatalogSnapshot = { stamp: CatalogStamp; rows: CatalogRows }

// An aggregate without GROUP BY always returns one row; the fallback only satisfies the types.
function firstStamp(rows: CatalogStamp[]): CatalogStamp {
  return rows[0] ?? EMPTY_CATALOG_STAMP
}

export function createCatalogRepository(db: Database) {
  const isActiveCategory = and(eq(category.isActive, true), isNull(category.archivedAt))
  const isActiveProduct = and(eq(product.isActive, true), isNull(product.archivedAt))
  const isActiveVariant = and(eq(variant.isActive, true), isNull(variant.archivedAt))

  return {
    async readStamp(): Promise<CatalogStamp> {
      return firstStamp(await selectCatalogStamp(db))
    },

    // One batch: a single round trip, read as one consistent snapshot with its own stamp.
    async readSnapshot(): Promise<CatalogSnapshot> {
      const [
        stamp,
        categories,
        products,
        optionGroups,
        optionValues,
        variants,
        variantOptionValues,
        variantPrices,
      ] = await db.batch([
        selectCatalogStamp(db),
        db
          .select({ id: category.id, name: category.name, sortOrder: category.sortOrder })
          .from(category)
          .where(isActiveCategory)
          .orderBy(asc(category.sortOrder), asc(category.id)),
        db
          .select({
            id: product.id,
            categoryId: product.categoryId,
            name: product.name,
            sortOrder: product.sortOrder,
          })
          .from(product)
          .where(isActiveProduct)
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
          })
          .from(variant)
          .where(isActiveVariant)
          .orderBy(asc(variant.sortOrder), asc(variant.id)),
        selectVariantOptionValues(db),
        selectVariantPrices(db),
      ])
      return {
        stamp: firstStamp(stamp),
        rows: {
          categories,
          products,
          optionGroups,
          optionValues,
          variants,
          variantOptionValues,
          variantPrices,
        },
      }
    },
  }
}

export type CatalogRepository = ReturnType<typeof createCatalogRepository>
