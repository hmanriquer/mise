import type { CatalogEditorProduct, CatalogEditorResponse } from "@workspace/contracts"
import type { CatalogEditorRows, EditorProductRow } from "../types/catalog-editor-rows"
import { buildCatalogLookups, type CatalogLookups } from "./catalog-lookups"
import { toCatalogProduct } from "./to-catalog-product"

function toEditorProduct(
  product: EditorProductRow,
  lookups: CatalogLookups,
  variantVersions: ReadonlyMap<string, number>,
): CatalogEditorProduct {
  const catalogProduct = toCatalogProduct(product, lookups)
  // Every variant toCatalogProduct keeps came from the rows, so its version is always known.
  const variants = catalogProduct.variants.flatMap((variant) => {
    const version = variantVersions.get(variant.id)
    return version === undefined ? [] : [{ ...variant, version }]
  })
  return { ...catalogProduct, isActive: product.isActive, version: product.version, variants }
}

// The devices' mapping (option order, hidden variants) plus each row's version and state.
export function toCatalogEditorResponse(rows: CatalogEditorRows): CatalogEditorResponse {
  const lookups = buildCatalogLookups(rows)
  const variantVersions = new Map(rows.variants.map((variant) => [variant.id, variant.version]))
  return {
    categories: rows.categories.map(({ id, name, sortOrder, isActive, version }) => ({
      id,
      name,
      sortOrder,
      isActive,
      version,
    })),
    products: rows.categories.flatMap((category) =>
      rows.products
        .filter((product) => product.categoryId === category.id)
        .map((product) => toEditorProduct(product, lookups, variantVersions)),
    ),
  }
}
