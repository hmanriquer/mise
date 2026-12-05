import { type CatalogEditorProduct, type CatalogEditorVariant, CHANNEL } from "@workspace/contracts"
import type { ProductFormValues, VariantCells } from "../types/product-form"
import { toMoneyInput } from "./money-input"

const REVISION_SEPARATOR = ":"

// Changes whenever any row of the product is saved, here or on another device: the editor
// restarts from the server's values then.
export function productRevision(product: CatalogEditorProduct): string {
  return [product.id, product.version, ...product.variants.map((variant) => variant.version)].join(
    REVISION_SEPARATOR,
  )
}

// The editor's starting values: what the server holds now, as the owner would type it.
export function toProductFormValues(product: CatalogEditorProduct): ProductFormValues {
  const byVariant = (typedValue: (variant: CatalogEditorVariant) => string) =>
    Object.fromEntries(product.variants.map((variant) => [variant.id, typedValue(variant)]))
  return {
    name: product.name,
    categoryId: product.categoryId,
    isActive: product.isActive,
    typedDidiPrices: [],
    counter: byVariant((variant) => toMoneyInput(variant.prices[CHANNEL.counter])),
    didiFood: byVariant((variant) => toMoneyInput(variant.prices[CHANNEL.didiFood])),
    cost: byVariant((variant) => toMoneyInput(variant.estimatedCostCents)),
  }
}

// One variant's three typed values; null when the form has no row for it.
export function cellsOf(values: ProductFormValues, variantId: string): VariantCells | null {
  const counter = values.counter[variantId]
  const didiFood = values.didiFood[variantId]
  const cost = values.cost[variantId]
  if (counter === undefined || didiFood === undefined || cost === undefined) {
    return null
  }
  return { counter, didiFood, cost }
}

// Typing in a DiDi Food cell, even the same amount again, is what confirms an example price.
export function withTypedDidiPrice(typed: readonly string[], variantId: string): string[] {
  return typed.includes(variantId) ? [...typed] : [...typed, variantId]
}
