import { VARIANT_LABEL_SEPARATOR } from "../constants/catalog-edit"
import type {
  ExistingVariant,
  GenerationPlan,
  NewVariant,
  StructureGroup,
  StructureValue,
} from "../types/variant-generation"
import { cartesianProduct } from "./cartesian-product"

export type GenerationInput = {
  productName: string
  groups: readonly StructureGroup[]
  variants: readonly ExistingVariant[]
}

// A combination is a set: the same values in any order are the same variant.
function combinationKey(optionValueIds: readonly string[]): string {
  return JSON.stringify([...optionValueIds].sort())
}

function toWanted(productName: string, groups: readonly StructureGroup[]): NewVariant[] {
  // A group still waiting for its first value must not wipe out every variant.
  const groupsWithValues = groups.filter((group) => group.values.length > 0)
  const combinations = cartesianProduct<StructureValue>(
    groupsWithValues.map((group) => group.values),
  )
  return combinations.map((values, sortOrder) => ({
    label:
      values.length === 0
        ? productName
        : values.map((value) => value.name).join(VARIANT_LABEL_SEPARATOR),
    sortOrder,
    optionValueIds: values.map((value) => value.id),
  }))
}

// Keeps the variants (and so their prices and costs) whose combination still exists,
// creates the missing ones and archives the rest.
export function planVariantGeneration(input: GenerationInput): GenerationPlan {
  const wanted = new Map(
    toWanted(input.productName, input.groups).map((variant) => [
      combinationKey(variant.optionValueIds),
      variant,
    ]),
  )
  const plan: GenerationPlan = { create: [], relabel: [], keptIds: [], archivedIds: [] }
  for (const variant of input.variants) {
    const key = combinationKey(variant.optionValueIds)
    const match = wanted.get(key)
    if (!match) {
      plan.archivedIds.push(variant.id)
      continue
    }
    wanted.delete(key)
    plan.keptIds.push(variant.id)
    if (match.label !== variant.label || match.sortOrder !== variant.sortOrder) {
      plan.relabel.push({ id: variant.id, label: match.label, sortOrder: match.sortOrder })
    }
  }
  plan.create = [...wanted.values()]
  return plan
}
