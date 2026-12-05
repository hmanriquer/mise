import type { CatalogEditorProduct, CatalogOptionGroup } from "@workspace/contracts"
import { MATRIX_OPTION_GROUPS } from "../constants/catalog-admin-settings"
import { type GridHeader, PRICE_GRID_KIND, type PriceGrid } from "../types/price-grid"

const SINGLE_VARIANT = 1
const NO_OPTIONS = 0
const CORNER_SEPARATOR = " / "
const PAIR_SEPARATOR = "|"

function pairKey(rowValueId: string, columnValueId: string): string {
  return `${rowValueId}${PAIR_SEPARATOR}${columnValueId}`
}

function toHeaders(group: CatalogOptionGroup): GridHeader[] {
  return group.values.map((value) => ({ id: value.id, name: value.name }))
}

function toMatrix(
  product: CatalogEditorProduct,
  rowGroup: CatalogOptionGroup,
  columnGroup: CatalogOptionGroup,
): PriceGrid {
  // A variant lists its option values in group order: [row value, column value].
  const variantByPair = new Map(
    product.variants.map((variant) => {
      const [rowValueId = "", columnValueId = ""] = variant.optionValueIds
      return [pairKey(rowValueId, columnValueId), variant.id]
    }),
  )
  const columns = toHeaders(columnGroup)
  return {
    kind: PRICE_GRID_KIND.matrix,
    corner: `${rowGroup.name}${CORNER_SEPARATOR}${columnGroup.name}`,
    columns,
    rows: toHeaders(rowGroup).map((row) => ({
      ...row,
      cells: columns.map((column) => ({
        column,
        variantId: variantByPair.get(pairKey(row.id, column.id)) ?? null,
      })),
    })),
  }
}

// How the editor lays out a product's variants for pricing.
export function buildPriceGrid(product: CatalogEditorProduct): PriceGrid {
  const [rowGroup, columnGroup] = product.optionGroups
  if (product.optionGroups.length === MATRIX_OPTION_GROUPS && rowGroup && columnGroup) {
    return toMatrix(product, rowGroup, columnGroup)
  }
  const [onlyVariant] = product.variants
  if (
    product.optionGroups.length === NO_OPTIONS &&
    product.variants.length === SINGLE_VARIANT &&
    onlyVariant
  ) {
    return { kind: PRICE_GRID_KIND.single, variantId: onlyVariant.id }
  }
  return {
    kind: PRICE_GRID_KIND.list,
    rows: product.variants.map((variant) => ({ variantId: variant.id, label: variant.label })),
  }
}
