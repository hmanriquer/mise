import { REPORT_PERIOD, type ReportPeriod, reportPeriodSchema } from "@workspace/contracts"
import { ToggleGroup, ToggleGroupItem } from "@workspace/ui/components/toggle-group"
import { DASHBOARD_COPY, PERIOD_LABELS } from "../constants/copy"

const PERIODS = Object.values(REPORT_PERIOD)
const FLUSH_SPACING = 0

interface PeriodToggleProps {
  period: ReportPeriod
  onPeriodChange: (period: ReportPeriod) => void
}

export function PeriodToggle({ period, onPeriodChange }: PeriodToggleProps) {
  return (
    <ToggleGroup
      aria-label={DASHBOARD_COPY.period.label}
      variant="outline"
      spacing={FLUSH_SPACING}
      value={[period]}
      onValueChange={(values) => {
        // Pressing the selected period again empties the group; the period stays as it was.
        const picked = reportPeriodSchema.safeParse(values[0])
        if (picked.success) {
          onPeriodChange(picked.data)
        }
      }}
      className="min-h-11"
    >
      {PERIODS.map((value) => (
        <ToggleGroupItem key={value} value={value} className="min-h-11 px-4">
          {PERIOD_LABELS[value]}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}
