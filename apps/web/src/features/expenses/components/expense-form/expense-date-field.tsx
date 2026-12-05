import { Calendar03Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import type { BusinessDate } from "@workspace/contracts"
import { Button } from "@workspace/ui/components/button"
import { Calendar } from "@workspace/ui/components/calendar"
import { Field, FieldLabel } from "@workspace/ui/components/field"
import { Popover, PopoverContent, PopoverTrigger } from "@workspace/ui/components/popover"
import { useId, useState } from "react"
import { es } from "react-day-picker/locale"
import { fromCalendarDate, toCalendarDate } from "@/features/dashboard"
import { EXPENSES_COPY } from "../../constants/copy"
import { expenseDateLabel } from "../../helpers/expense-dates"

interface ExpenseDateFieldProps {
  value: BusinessDate
  today: BusinessDate
  onChange: (date: BusinessDate) => void
}

// Today by default; an expense is never dated in the future.
export function ExpenseDateField({ value, today, onChange }: ExpenseDateFieldProps) {
  const id = useId()
  const [open, setOpen] = useState(false)
  const selected = toCalendarDate(value)

  return (
    <Field>
      <FieldLabel htmlFor={id}>{EXPENSES_COPY.form.date}</FieldLabel>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          render={<Button id={id} variant="outline" className="min-h-11 justify-start" />}
        >
          <HugeiconsIcon icon={Calendar03Icon} strokeWidth={2} data-icon="inline-start" />
          {expenseDateLabel(value, today)}
        </PopoverTrigger>
        <PopoverContent align="start" className="w-auto p-0">
          <Calendar
            mode="single"
            locale={es}
            selected={selected}
            defaultMonth={selected}
            disabled={{ after: toCalendarDate(today) }}
            onSelect={(date) => {
              if (date) {
                onChange(fromCalendarDate(date))
                setOpen(false)
              }
            }}
          />
        </PopoverContent>
      </Popover>
    </Field>
  )
}
