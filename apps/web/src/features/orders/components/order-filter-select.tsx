import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select"
import type { FilterOption } from "../types/filter-option"

interface OrderFilterSelectProps<Value extends string> {
  label: string
  value: Value
  options: readonly FilterOption<Value>[]
  onValueChange: (value: Value) => void
}

// The shadcn select with a 44 px trigger, named for screen readers by its filter.
export function OrderFilterSelect<Value extends string>({
  label,
  value,
  options,
  onValueChange,
}: OrderFilterSelectProps<Value>) {
  return (
    <Select
      items={options}
      value={value}
      onValueChange={(next) => {
        if (next !== null) {
          onValueChange(next)
        }
      }}
    >
      <SelectTrigger aria-label={label} className="min-h-11">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value} className="min-h-11">
              {option.label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}
