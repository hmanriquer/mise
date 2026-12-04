export type StructureValue = { id: string; name: string }

// An active option group with its active values, in sort order.
export type StructureGroup = { values: StructureValue[] }

// A variant that is not archived, with the option values it is made of.
export type ExistingVariant = {
  id: string
  label: string
  sortOrder: number
  optionValueIds: string[]
}

export type NewVariant = Omit<ExistingVariant, "id">

export type VariantPlacement = Pick<ExistingVariant, "id" | "label" | "sortOrder">

export type GenerationPlan = {
  create: NewVariant[]
  // Kept variants whose label or position changed, e.g. after a value was renamed.
  relabel: VariantPlacement[]
  keptIds: string[]
  archivedIds: string[]
}
