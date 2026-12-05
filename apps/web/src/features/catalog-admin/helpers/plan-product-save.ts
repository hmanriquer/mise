import {
  type CatalogEditorProduct,
  type CatalogEditorVariant,
  CHANNEL,
  type UpdateProductRequest,
  type VariantEdit,
} from "@workspace/contracts"
import type { ProductFormValues, VariantCells } from "../types/product-form"
import type { ProductSavePlan } from "../types/product-save-plan"
import { parseMoneyInput } from "./money-input"
import { cellsOf } from "./product-form-values"

type VariantChanges = Omit<VariantEdit, "variantId" | "version">

function changedPrice(typed: string, stored: number | undefined): number | undefined {
  const cents = parseMoneyInput(typed)
  return cents === null || cents === stored ? undefined : cents
}

function didiPrice(
  cells: VariantCells,
  variant: CatalogEditorVariant,
  values: ProductFormValues,
): number | undefined {
  if (!variant.placeholderPrices.includes(CHANNEL.didiFood)) {
    return changedPrice(cells.didiFood, variant.prices[CHANNEL.didiFood])
  }
  // An example price stays one until the owner types it; sending it, even unchanged, confirms it.
  if (!values.typedDidiPrices.includes(variant.id)) {
    return undefined
  }
  return parseMoneyInput(cells.didiFood) ?? undefined
}

function changedCost(typed: string, stored: number | null): number | null | undefined {
  const cents = parseMoneyInput(typed)
  return cents === stored ? undefined : cents
}

function withoutUnchanged<Changes extends object>(changes: Changes): Partial<Changes> {
  return Object.fromEntries(
    Object.entries(changes).filter(([, value]) => value !== undefined),
  ) as Partial<Changes>
}

function toVariantEdits(variant: CatalogEditorVariant, values: ProductFormValues): VariantEdit[] {
  const cells = cellsOf(values, variant.id)
  if (cells === null) {
    return []
  }
  const changes: VariantChanges = withoutUnchanged({
    [CHANNEL.counter]: changedPrice(cells.counter, variant.prices[CHANNEL.counter]),
    [CHANNEL.didiFood]: didiPrice(cells, variant, values),
    costCents: changedCost(cells.cost, variant.estimatedCostCents),
  })
  if (Object.keys(changes).length === 0) {
    return []
  }
  return [{ variantId: variant.id, version: variant.version, ...changes }]
}

function productChanges(
  product: CatalogEditorProduct,
  values: ProductFormValues,
): UpdateProductRequest | null {
  const name = values.name.trim()
  const changes = withoutUnchanged({
    name: name === product.name ? undefined : name,
    categoryId: values.categoryId === product.categoryId ? undefined : values.categoryId,
    isActive: values.isActive === product.isActive ? undefined : values.isActive,
  })
  return Object.keys(changes).length === 0 ? null : { version: product.version, ...changes }
}

// What one "Guardar cambios" sends: only what changed, each row with the version it was read at.
// The whole matrix goes in one bulk request (one db.batch() on the server).
export function planProductSave(
  product: CatalogEditorProduct,
  values: ProductFormValues,
): ProductSavePlan {
  return {
    productChanges: productChanges(product, values),
    variantEdits: product.variants.flatMap((variant) => toVariantEdits(variant, values)),
  }
}
