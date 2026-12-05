import { and, type Database, eq, isNull, product } from "@workspace/db"
import { savedStamp } from "./edit-stamps"

// The product version guards its option groups, values and generated variants too.
export function selectProductVersion(db: Database, productId: string) {
  return db
    .select({ version: product.version, name: product.name })
    .from(product)
    .where(and(eq(product.id, productId), isNull(product.archivedAt)))
}

export function whereCurrentProduct(productId: string, version: number) {
  return and(eq(product.id, productId), eq(product.version, version), isNull(product.archivedAt))
}

// Put first in a structure save's batch, so the save moves the product's version.
export function bumpProductVersion(
  db: Database,
  productId: string,
  version: number,
  editedAt: number,
) {
  return db
    .update(product)
    .set(savedStamp(product, editedAt))
    .where(whereCurrentProduct(productId, version))
}
