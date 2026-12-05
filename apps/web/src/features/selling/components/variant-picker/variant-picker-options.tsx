import { FieldDescription, FieldGroup } from "@workspace/ui/components/field"
import { useState } from "react"
import type { ChannelProduct } from "@/features/catalog"
import { SELL_COPY } from "../../constants/copy"
import { findVariant, optionChoices, selectOption } from "../../helpers/variant-selection"
import type { OptionSelection } from "../../types/option-selection"
import { OptionGroupField } from "./option-group-field"
import { OPTION_GROUP_LAYOUT } from "./types"

interface VariantPickerOptionsProps {
  product: ChannelProduct
  onPick: (variantId: string) => void
}

// One toggle group per option group; the tap that completes the selection adds the variant.
export function VariantPickerOptions({ product, onPick }: VariantPickerOptionsProps) {
  const [selection, setSelection] = useState<OptionSelection>({})
  const lastGroup = product.optionGroups.at(-1)

  const handleSelect = (groupId: string, valueId: string | undefined) => {
    const next = selectOption(selection, groupId, valueId)
    const variant = findVariant(product, next)
    if (variant !== null) {
      onPick(variant.id)
      return
    }
    setSelection(next)
  }

  return (
    <FieldGroup>
      {product.optionGroups.map((group) => (
        <OptionGroupField
          key={group.id}
          name={group.name}
          choices={optionChoices(product, selection, group)}
          layout={group === lastGroup ? OPTION_GROUP_LAYOUT.priced : OPTION_GROUP_LAYOUT.segmented}
          selectedValueId={selection[group.id]}
          onSelect={(valueId) => handleSelect(group.id, valueId)}
        />
      ))}
      {lastGroup ? (
        <FieldDescription className="-mt-4 text-xs">
          {SELL_COPY.picker.completeHint(lastGroup.name)}
        </FieldDescription>
      ) : null}
    </FieldGroup>
  )
}
