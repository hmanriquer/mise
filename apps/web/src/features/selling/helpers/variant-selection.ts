import type { CatalogOptionGroup } from "@workspace/contracts"
import type { ChannelProduct, ChannelVariant } from "@/features/catalog"
import type { OptionChoice, OptionSelection } from "../types/option-selection"

// A product with option groups is chosen in the picker; any other adds on one tap.
export function needsPicker(product: ChannelProduct): boolean {
  return product.optionGroups.length > 0
}

export function isSelectionComplete(product: ChannelProduct, selection: OptionSelection): boolean {
  return product.optionGroups.every((group) => selection[group.id] !== undefined)
}

// The variant that has every chosen value; null until each group has one.
export function findVariant(
  product: ChannelProduct,
  selection: OptionSelection,
): ChannelVariant | null {
  if (!isSelectionComplete(product, selection)) {
    return null
  }
  const chosen = Object.values(selection)
  return (
    product.variants.find((variant) =>
      chosen.every((valueId) => variant.optionValueIds.includes(valueId)),
    ) ?? null
  )
}

// What a value would cost given the rest of the selection; null while that is not known yet.
export function optionPriceCents(
  product: ChannelProduct,
  selection: OptionSelection,
  groupId: string,
  valueId: string,
): number | null {
  return findVariant(product, { ...selection, [groupId]: valueId })?.priceCents ?? null
}

export function startingPriceCents(product: ChannelProduct): number {
  return Math.min(...product.variants.map((variant) => variant.priceCents))
}

function otherGroupsChosen(
  product: ChannelProduct,
  selection: OptionSelection,
  groupId: string,
): boolean {
  return product.optionGroups.every((group) => group.id === groupId || group.id in selection)
}

// Each value of a group with its price for the rest of the selection, and whether that
// combination is sold at all.
export function optionChoices(
  product: ChannelProduct,
  selection: OptionSelection,
  group: CatalogOptionGroup,
): OptionChoice[] {
  const othersChosen = otherGroupsChosen(product, selection, group.id)
  return group.values.map((value) => {
    const priceCents = optionPriceCents(product, selection, group.id, value.id)
    return {
      id: value.id,
      name: value.name,
      priceCents,
      isUnavailable: othersChosen && priceCents === null,
    }
  })
}

// Sets or, with no value, clears one group's choice.
export function selectOption(
  selection: OptionSelection,
  groupId: string,
  valueId: string | undefined,
): OptionSelection {
  const { [groupId]: _previous, ...rest } = selection
  return valueId === undefined ? rest : { ...rest, [groupId]: valueId }
}
