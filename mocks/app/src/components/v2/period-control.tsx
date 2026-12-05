import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowLeft01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons"

import { Button } from "@/components/ui/button"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { EXPENSES_COPY } from "@/copy/expenses"

/** Same Día / Semana / Mes + arrows control as the locked Tablero. */
export function PeriodControl({
  value = "semana",
}: {
  value?: "dia" | "semana" | "mes"
}) {
  return (
    <>
      <ToggleGroup
        variant="outline"
        spacing={0}
        value={[value]}
        className="min-h-11"
      >
        <ToggleGroupItem value="dia" className="min-h-11 px-4">
          {EXPENSES_COPY.periods.day}
        </ToggleGroupItem>
        <ToggleGroupItem value="semana" className="min-h-11 px-4">
          {EXPENSES_COPY.periods.week}
        </ToggleGroupItem>
        <ToggleGroupItem value="mes" className="min-h-11 px-4">
          {EXPENSES_COPY.periods.month}
        </ToggleGroupItem>
      </ToggleGroup>
      <Button variant="outline" size="icon" className="min-h-11 min-w-11">
        <HugeiconsIcon icon={ArrowLeft01Icon} strokeWidth={2} />
        <span className="sr-only">{EXPENSES_COPY.previousPeriod}</span>
      </Button>
      <Button variant="outline" size="icon" className="min-h-11 min-w-11">
        <HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} />
        <span className="sr-only">{EXPENSES_COPY.nextPeriod}</span>
      </Button>
    </>
  )
}
