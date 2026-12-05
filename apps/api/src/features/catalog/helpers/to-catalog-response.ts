import type { CatalogResponse } from "@workspace/contracts"
import type { CatalogRows } from "../types/catalog-rows"
import { buildCatalogLookups } from "./catalog-lookups"
import { toCatalogProduct } from "./to-catalog-product"

export type CatalogMeta = Pick<CatalogResponse, "version" | "generatedAt">

// Products are emitted category by category, so a hidden category hides its products too.
export function toCatalogResponse(rows: CatalogRows, meta: CatalogMeta): CatalogResponse {
  const lookups = buildCatalogLookups(rows)
  return {
    version: meta.version,
    generatedAt: meta.generatedAt,
    categories: rows.categories.map((category) => ({
      id: category.id,
      name: category.name,
      sortOrder: category.sortOrder,
    })),
    products: rows.categories.flatMap((category) =>
      (lookups.productsByCategory.get(category.id) ?? []).map((product) =>
        toCatalogProduct(product, lookups),
      ),
    ),
  }
}
