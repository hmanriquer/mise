import { type Database, product, variant, variantPrice } from "@workspace/db"
import { archivedStamp, firstVersion, savedStamp } from "./edit-stamps"
import { selectProductVersion, whereCurrentProduct } from "./product-guard"

export type ProductInsert = typeof product.$inferInsert
export type ProductChanges = Partial<
  Pick<ProductInsert, "categoryId" | "name" | "sortOrder" | "isActive">
>

// A new product with its one variant and that variant's prices.
export type NewProductRows = {
  product: ProductInsert
  variant: typeof variant.$inferInsert
  prices: (typeof variantPrice.$inferInsert)[]
}

export function createProductWriteRepository(db: Database) {
  return {
    // One batch: a product never exists without its sellable variant.
    async insertWithVariant(rows: NewProductRows): Promise<void> {
      await db.batch([
        db.insert(product).values(rows.product),
        db.insert(variant).values(rows.variant),
        db.insert(variantPrice).values(rows.prices),
      ])
    },

    // Undefined when the product is archived or missing.
    findVersion(id: string): Promise<number | undefined> {
      return firstVersion(selectProductVersion(db, id))
    },

    update(id: string, version: number, changes: ProductChanges, editedAt: number) {
      return firstVersion(
        db
          .update(product)
          .set({ ...changes, ...savedStamp(product, editedAt) })
          .where(whereCurrentProduct(id, version))
          .returning({ version: product.version }),
      )
    },

    // Orders reference variants, so a product is only ever archived, never deleted.
    archive(id: string, version: number, editedAt: number) {
      return firstVersion(
        db
          .update(product)
          .set(archivedStamp(product, editedAt))
          .where(whereCurrentProduct(id, version))
          .returning({ version: product.version }),
      )
    },
  }
}

export type ProductWriteRepository = ReturnType<typeof createProductWriteRepository>
