import { Calendar01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import type { BusinessDate } from "@workspace/contracts"
import { Button } from "@workspace/ui/components/button"
import { Calendar } from "@workspace/ui/components/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@workspace/ui/components/popover"
import { useState } from "react"
import { es } from "react-day-picker/locale"
import { DASHBOARD_COPY } from "../constants/copy"
import { fromCalendarDate, toCalendarDate } from "../helpers/calendar-date"

interface JumpToDatePopoverProps {
  selected: BusinessDate
  today: BusinessDate
  onDatePick: (date: BusinessDate) => void
}

export function JumpToDatePopover({ selected, today, onDatePick }: JumpToDatePopoverProps) {
  const [open, setOpen] = useState(false)
  const selectedDate = toCalendarDate(selected)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger render={<Button variant="outline" className="min-h-11" />}>
        <HugeiconsIcon icon={Calendar01Icon} strokeWidth={2} data-icon="inline-start" />
        {DASHBOARD_COPY.period.jumpToDate}
      </PopoverTrigger>
      <PopoverContent align="end" className="w-auto p-0">
        <Calendar
          mode="single"
          locale={es}
          selected={selectedDate}
          defaultMonth={selectedDate}
          disabled={{ after: toCalendarDate(today) }}
          onSelect={(date) => {
            if (date) {
              onDatePick(fromCalendarDate(date))
              setOpen(false)
            }
          }}
        />
      </PopoverContent>
    </Popover>
  )
}
