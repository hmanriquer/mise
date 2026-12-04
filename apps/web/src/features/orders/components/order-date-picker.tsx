import { Calendar03Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { type BusinessDate, WEEK_START } from "@workspace/contracts"
import { Button } from "@workspace/ui/components/button"
import { Calendar } from "@workspace/ui/components/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@workspace/ui/components/popover"
import { useState } from "react"
import { es } from "react-day-picker/locale"
import { fromCalendarDate, toCalendarDate } from "@/features/shared"
import { ORDERS_COPY } from "../constants/copy"

interface OrderDatePickerProps {
  label: string
  selected: BusinessDate
  today: BusinessDate
  onDatePick: (date: BusinessDate) => void
}

// Past dates come from the server, so the picker exists only online.
export function OrderDatePicker({ label, selected, today, onDatePick }: OrderDatePickerProps) {
  const [open, setOpen] = useState(false)
  const selectedDate = toCalendarDate(selected)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        aria-label={`${ORDERS_COPY.filters.date}: ${label}`}
        render={<Button variant="outline" className="min-h-11" />}
      >
        <HugeiconsIcon icon={Calendar03Icon} strokeWidth={2} data-icon="inline-start" />
        {label}
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto p-0">
        <Calendar
          mode="single"
          locale={es}
          weekStartsOn={WEEK_START}
          selected={selectedDate}
          defaultMonth={selectedDate}
          disabled={{ after: toCalendarDate(today) }}
          className="[--cell-size:--spacing(11)]"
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

// Offline only today's sales on this device exist.
export function LockedDateButton() {
  return (
    <Button variant="outline" className="min-h-11" disabled>
      <HugeiconsIcon icon={Calendar03Icon} strokeWidth={2} data-icon="inline-start" />
      {ORDERS_COPY.offline.dateLocked}
    </Button>
  )
}
