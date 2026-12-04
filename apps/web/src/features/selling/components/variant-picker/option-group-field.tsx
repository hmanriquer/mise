import { formatMxn } from "@workspace/contracts"
import { Field, FieldLabel } from "@workspace/ui/components/field"
import { ToggleGroup, ToggleGroupItem } from "@workspace/ui/components/toggle-group"
import { useId } from "react"
import { OPTION_GROUP_LAYOUT, type OptionChoice, type OptionGroupLayout } from "./types"

interface OptionGroupFieldProps {
  name: string
  choices: readonly OptionChoice[]
  layout: OptionGroupLayout
  selectedValueId: string | undefined
  onSelect: (valueId: string | undefined) => void
}

const SEGMENTED_SPACING = 0
const PRICED_SPACING = 2

const LAYOUT_STYLES = {
  [OPTION_GROUP_LAYOUT.segmented]: {
    spacing: SEGMENTED_SPACING,
    group: "flex w-full",
    item: "min-h-11 flex-1 px-3",
  },
  [OPTION_GROUP_LAYOUT.priced]: {
    spacing: PRICED_SPACING,
    group: "grid w-full auto-cols-fr grid-flow-col",
    item: "h-auto min-h-14 flex-col gap-0.5 px-1 py-2",
  },
} as const

export function OptionGroupField({
  name,
  choices,
  layout,
  selectedValueId,
  onSelect,
}: OptionGroupFieldProps) {
  const labelId = useId()
  const styles = LAYOUT_STYLES[layout]

  return (
    <Field>
      <FieldLabel id={labelId}>{name}</FieldLabel>
      <ToggleGroup
        aria-labelledby={labelId}
        variant="outline"
        spacing={styles.spacing}
        value={selectedValueId === undefined ? [] : [selectedValueId]}
        onValueChange={(values) =>
          onSelect(values[0] === undefined ? undefined : String(values[0]))
        }
        className={styles.group}
      >
        {choices.map((choice) => (
          <ToggleGroupItem
            key={choice.id}
            value={choice.id}
            disabled={choice.isUnavailable}
            className={styles.item}
          >
            <span>{choice.name}</span>
            {choice.priceCents === null ? null : (
              <span className="text-xs font-medium tabular-nums">
                {formatMxn(choice.priceCents)}
              </span>
            )}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </Field>
  )
}
