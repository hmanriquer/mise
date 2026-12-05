import type { KpiChange } from "@workspace/contracts"
import { Badge } from "@workspace/ui/components/badge"
import { DASHBOARD_COPY } from "../constants/copy"
import { formatSignedPercent } from "../helpers/format-figures"

interface KpiChangeBadgeProps {
  change: KpiChange
  // How the absolute change reads for this KPI: money or a count.
  formatDelta: (delta: number) => string
}

export function KpiChangeBadge({ change, formatDelta }: KpiChangeBadgeProps) {
  if (change.pct === null || change.delta === null) {
    return (
      <Badge variant="secondary">
        <span aria-hidden="true">{DASHBOARD_COPY.kpis.noComparison}</span>
        <span className="sr-only">{DASHBOARD_COPY.kpis.noComparisonDescription}</span>
      </Badge>
    )
  }
  return (
    <Badge variant="secondary" className="tabular-nums">
      {formatSignedPercent(change.pct)}
      <span className="sr-only">
        {DASHBOARD_COPY.kpis.changeDescription(formatDelta(change.delta))}
      </span>
    </Badge>
  )
}
