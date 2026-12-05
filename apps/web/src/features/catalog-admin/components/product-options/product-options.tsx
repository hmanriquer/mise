import type { CatalogOptionGroup, CatalogOptionValue } from "@workspace/contracts"
import { Accordion } from "@workspace/ui/components/accordion"
import { useState } from "react"
import { CATALOG_ADMIN_COPY } from "../../constants/copy"
import type { NewOptionValueFormValues } from "../../types/product-form"
import { OptionGroupItem } from "./option-group-item"
import { RemoveOptionValueDialog } from "./remove-option-value-dialog"

const COPY = CATALOG_ADMIN_COPY.options
const NONE = 0

interface ProductOptionsProps {
  groups: readonly CatalogOptionGroup[]
  // How many variants removing a value archives.
  countVariantsWith: (valueId: string) => number
  busy: boolean
  onAddValue: (group: CatalogOptionGroup, values: NewOptionValueFormValues) => void
  onRemoveValue: (value: CatalogOptionValue) => void
}

// The accordion of option groups (Sabor, Relleno). Each change saves on its own.
export function ProductOptions({
  groups,
  countVariantsWith,
  busy,
  onAddValue,
  onRemoveValue,
}: ProductOptionsProps) {
  const [valueToRemove, setValueToRemove] = useState<CatalogOptionValue | null>(null)

  return (
    <section className="flex flex-col gap-2">
      <h3 className="font-heading text-sm font-medium">{COPY.title}</h3>
      <Accordion>
        {groups.map((group) => (
          <OptionGroupItem
            key={group.id}
            group={group}
            busy={busy}
            onAddValue={(values) => onAddValue(group, values)}
            onRemoveValue={setValueToRemove}
          />
        ))}
      </Accordion>
      <p className="text-muted-foreground text-xs">{COPY.hint}</p>
      <RemoveOptionValueDialog
        value={valueToRemove}
        affectedVariants={valueToRemove === null ? NONE : countVariantsWith(valueToRemove.id)}
        onCancel={() => setValueToRemove(null)}
        onConfirm={(value) => {
          setValueToRemove(null)
          onRemoveValue(value)
        }}
      />
    </section>
  )
}
