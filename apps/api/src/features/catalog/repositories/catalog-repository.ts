import {
  and,
  asc,
  category,
  type Database,
  eq,
  isNull,
  optionGroup,
  optionValue,
  product,
  variant,
  variantOptionValue,
  variantPrice,
} from "@workspace/db"
import type { CatalogRows, CatalogStamp } from "../types/catalog-rows"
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
        db
          .select({
            id: optionGroup.id,
            productId: optionGroup.productId,
            name: optionGroup.name,
            sortOrder: optionGroup.sortOrder,
          })
          .from(optionGroup)
          .where(isNull(optionGroup.archivedAt))
          .orderBy(asc(optionGroup.sortOrder), asc(optionGroup.id)),
        db
          .select({
            id: optionValue.id,
            optionGroupId: optionValue.optionGroupId,
            name: optionValue.name,
            sortOrder: optionValue.sortOrder,
          })
          .from(optionValue)
          .where(isNull(optionValue.archivedAt))
          .orderBy(asc(optionValue.sortOrder), asc(optionValue.id)),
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
        db.select().from(variantOptionValue),
        db
          .select({
            variantId: variantPrice.variantId,
            channel: variantPrice.channel,
            priceCents: variantPrice.priceCents,
            isPlaceholder: variantPrice.isPlaceholder,
          })
          .from(variantPrice)
          .orderBy(asc(variantPrice.channel)),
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
