import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select"
import { cn } from "@workspace/ui/lib/utils"

export interface SelectOption<Value extends string> {
  value: Value
  label: string
}

interface ExpenseCategorySelectProps<Value extends string> {
  id?: string
  label?: string
  value: Value
  options: readonly SelectOption<Value>[]
  className?: string
  onValueChange: (value: Value) => void
}

// The shadcn select with a 44 px trigger, for the form's category and the list's filter.
export function ExpenseCategorySelect<Value extends string>({
  id,
  label,
  value,
  options,
  className,
  onValueChange,
}: ExpenseCategorySelectProps<Value>) {
  return (
    <Select
      items={options}
      value={value}
      onValueChange={(picked) => {
        const option = options.find((candidate) => candidate.value === picked)
        if (option) {
          onValueChange(option.value)
        }
      }}
    >
      <SelectTrigger id={id} aria-label={label} className={cn("min-h-11", className)}>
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
