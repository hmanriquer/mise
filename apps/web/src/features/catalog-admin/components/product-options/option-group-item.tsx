import { Cancel01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import type { CatalogOptionGroup, CatalogOptionValue } from "@workspace/contracts"
import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@workspace/ui/components/accordion"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import { CATALOG_ADMIN_COPY } from "../../constants/copy"
import type { NewOptionValueFormValues } from "../../types/product-form"
import { AddOptionValueForm } from "./add-option-value-form"

const COPY = CATALOG_ADMIN_COPY.options
const VALUE_LIST_SEPARATOR = ", "
// The last value of a group cannot go: every variant needs one value per group.
const MIN_VALUES = 1

interface OptionGroupItemProps {
  group: CatalogOptionGroup
  busy: boolean
  onAddValue: (values: NewOptionValueFormValues) => void
  onRemoveValue: (value: CatalogOptionValue) => void
}

export function OptionGroupItem({ group, busy, onAddValue, onRemoveValue }: OptionGroupItemProps) {
  const canRemove = group.values.length > MIN_VALUES
  return (
    <AccordionItem value={group.id}>
      <AccordionTrigger className="min-h-11 items-center">
        <span className="flex min-w-0 flex-col gap-0.5">
          <span>{COPY.summary(group.name, group.values.length)}</span>
          <span className="text-muted-foreground truncate text-xs font-normal">
            {group.values.map((value) => value.name).join(VALUE_LIST_SEPARATOR)}
          </span>
        </span>
      </AccordionTrigger>
      <AccordionContent className="flex flex-col gap-3">
        <div className="flex flex-wrap gap-2">
          {group.values.map((value) => (
            <Badge key={value.id} variant="outline" className="h-11 gap-1 pr-1 pl-3">
              {value.name}
              {canRemove ? (
                <Button
                  variant="ghost"
                  size="icon"
                  className="min-h-9 min-w-9"
                  disabled={busy}
                  aria-label={COPY.remove(value.name)}
                  onClick={() => onRemoveValue(value)}
                >
                  <HugeiconsIcon icon={Cancel01Icon} strokeWidth={2} />
                </Button>
              ) : null}
            </Badge>
          ))}
        </div>
        <AddOptionValueForm groupId={group.id} disabled={busy} onAdd={onAddValue} />
      </AccordionContent>
    </AccordionItem>
  )
}
