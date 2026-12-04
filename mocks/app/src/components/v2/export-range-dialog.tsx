import { es } from "react-day-picker/locale"

import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { EXPORTS_COPY } from "@/copy/exports"

const COPY = EXPORTS_COPY.dialog
const RANGE = { from: new Date(2026, 10, 1), to: new Date(2026, 10, 20) }
const TODAY = new Date(2026, 10, 20)

/** "Otro rango de fechas…" from the Exportar CSV menu: a dialog with a range calendar (#20). */
export function ExportRangeDialog({ open }: { open: boolean }) {
  return (
    <Dialog open={open}>
      <DialogContent
        className="max-h-[calc(100svh-2rem)] overflow-y-auto sm:max-w-3xl"
        initialFocus={false}
      >
        <DialogHeader>
          <DialogTitle>{COPY.title}</DialogTitle>
          <DialogDescription>{COPY.description}</DialogDescription>
        </DialogHeader>
        <div className="grid gap-6 sm:grid-cols-[minmax(0,1fr)_auto]">
          <FieldGroup className="content-start">
            <Field>
              <FieldLabel>{COPY.what}</FieldLabel>
              <ToggleGroup
                variant="outline"
                spacing={2}
                orientation="vertical"
                value={["orders"]}
                className="w-full flex-col"
              >
                <ToggleGroupItem
                  value="orders"
                  className="min-h-11 w-full justify-start px-4"
                >
                  {EXPORTS_COPY.orders}
                </ToggleGroupItem>
                <ToggleGroupItem
                  value="expenses"
                  className="min-h-11 w-full justify-start px-4"
                >
                  {EXPORTS_COPY.expenses}
                </ToggleGroupItem>
              </ToggleGroup>
            </Field>
            <Field>
              <FieldLabel>{COPY.range}</FieldLabel>
              <p className="font-heading text-lg font-medium">
                {COPY.rangeLabel}
              </p>
              <FieldDescription>{COPY.maxRange}</FieldDescription>
            </Field>
          </FieldGroup>
          <Calendar
            mode="range"
            locale={es}
            numberOfMonths={1}
            defaultMonth={new Date(2026, 10, 1)}
            selected={RANGE}
            disabled={{ after: TODAY }}
            weekStartsOn={1}
            today={TODAY}
            showOutsideDays={false}
            aria-label={COPY.range}
            className="self-start rounded-2xl border [--cell-size:--spacing(11)]"
          />
        </div>
        <DialogFooter>
          <Button variant="outline" className="min-h-11">
            {COPY.cancel}
          </Button>
          <Button className="min-h-11">{COPY.download}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
