import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"

type Option = { value: string; label: string }

/** shadcn Select composed with a 44 px trigger. Mock-only convenience, not a new primitive. */
export function SimpleSelect({
  id,
  value,
  options,
  ariaLabel,
  className,
  disabled,
}: {
  id?: string
  value: string
  options: Option[]
  ariaLabel?: string
  className?: string
  disabled?: boolean
}) {
  return (
    <Select items={options} defaultValue={value} disabled={disabled}>
      <SelectTrigger
        id={id}
        aria-label={ariaLabel}
        className={cn("min-h-11", className)}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}
