import {
  type BusinessDate,
  type DateRange,
  EXPORT_MAX_RANGE_DAYS,
  WEEK_START,
} from "@workspace/contracts"
import { Button } from "@workspace/ui/components/button"
import { Calendar } from "@workspace/ui/components/calendar"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog"
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@workspace/ui/components/field"
import { useState } from "react"
import type { DateRange as PickedRange } from "react-day-picker"
import { es } from "react-day-picker/locale"
import { fromCalendarDate, toCalendarDate } from "@/features/shared"
import { EXPORTS_COPY } from "../constants/copy"
import { defaultCustomRange, describeRange, isExportableRange } from "../helpers/export-range"
import { EXPORT_KIND, type ExportKind, type ExportRequest } from "../types/csv-export"
import { ExportKindField } from "./export-kind-field"

const COPY = EXPORTS_COPY.dialog

interface ExportRangeDialogProps {
  today: BusinessDate
  submitting: boolean
  onOpenChange: (open: boolean) => void
  onDownload: (request: ExportRequest) => void
}

function toRange(picked: PickedRange | undefined): DateRange | null {
  if (picked?.from === undefined || picked.to === undefined) {
    return null
  }
  return { from: fromCalendarDate(picked.from), to: fromCalendarDate(picked.to) }
}

function rangeHint(range: DateRange | null): string {
  if (range === null) return COPY.pickRange
  return isExportableRange(range) ? describeRange(range) : COPY.tooLong(EXPORT_MAX_RANGE_DAYS)
}

// "Otro rango de fechas…": what to export and a range calendar (weeks start on Monday).
export function ExportRangeDialog({
  today,
  submitting,
  onOpenChange,
  onDownload,
}: ExportRangeDialogProps) {
  const [kind, setKind] = useState<ExportKind>(EXPORT_KIND.orders)
  const [picked, setPicked] = useState<PickedRange | undefined>(() => {
    const initial = defaultCustomRange(today)
    return { from: toCalendarDate(initial.from), to: toCalendarDate(initial.to) }
  })
  const range = toRange(picked)
  const downloadable = range !== null && isExportableRange(range)

  return (
    <Dialog open onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100svh-2rem)] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>{COPY.title}</DialogTitle>
          <DialogDescription>{COPY.description}</DialogDescription>
        </DialogHeader>
        <div className="grid gap-6 sm:grid-cols-[minmax(0,1fr)_auto]">
          <FieldGroup className="content-start">
            <ExportKindField kind={kind} onKindChange={setKind} />
            <Field>
              <FieldLabel>{COPY.range}</FieldLabel>
              <p className="font-heading text-lg font-medium" aria-live="polite">
                {rangeHint(range)}
              </p>
              <FieldDescription>{COPY.maxRange(EXPORT_MAX_RANGE_DAYS)}</FieldDescription>
            </Field>
          </FieldGroup>
          <Calendar
            mode="range"
            locale={es}
            weekStartsOn={WEEK_START}
            numberOfMonths={1}
            defaultMonth={toCalendarDate(today)}
            selected={picked}
            onSelect={setPicked}
            disabled={{ after: toCalendarDate(today) }}
            showOutsideDays={false}
            className="self-start rounded-2xl border [--cell-size:--spacing(11)]"
          />
        </div>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" className="min-h-11" />}>
            {COPY.cancel}
          </DialogClose>
          <Button
            className="min-h-11"
            disabled={!downloadable || submitting}
            onClick={() => {
              if (range !== null) onDownload({ kind, range })
            }}
          >
            {COPY.download}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
