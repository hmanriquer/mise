import { formatMxn, type ReportChanges, type ReportTotals } from "@workspace/contracts"
import { Card, CardDescription, CardHeader, CardTitle } from "@workspace/ui/components/card"
import { DASHBOARD_COPY } from "../constants/copy"
import { formatCount, formatSignedCount, formatSignedMxn } from "../helpers/format-figures"
import { KpiChangeBadge } from "./kpi-change-badge"

type KpiKey = keyof ReportTotals

interface KpiDefinition {
  key: KpiKey
  label: string
  formatValue: (value: number) => string
  formatDelta: (delta: number) => string
}

function money(key: KpiKey, label: string): KpiDefinition {
  return { key, label, formatValue: formatMxn, formatDelta: formatSignedMxn }
}

const KPIS: readonly KpiDefinition[] = [
  money("salesCents", DASHBOARD_COPY.kpis.sales),
  money("expensesCents", DASHBOARD_COPY.kpis.expenses),
  money("estimatedCostCents", DASHBOARD_COPY.kpis.estimatedCost),
  money("estimatedMarginCents", DASHBOARD_COPY.kpis.estimatedMargin),
  money("cashFlowCents", DASHBOARD_COPY.kpis.cashFlow),
  {
    key: "orderCount",
    label: DASHBOARD_COPY.kpis.orders,
    formatValue: formatCount,
    formatDelta: formatSignedCount,
  },
  money("averageTicketCents", DASHBOARD_COPY.kpis.averageTicket),
]

interface KpiGridProps {
  totals: ReportTotals
  changes: ReportChanges
}

export function KpiGrid({ totals, changes }: KpiGridProps) {
  return (
    <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      {KPIS.map(({ key, label, formatValue, formatDelta }) => {
        const value = totals[key]
        return (
          <Card key={key} size="sm" role="group" aria-label={label}>
            <CardHeader className="gap-1">
              <div className="flex items-start justify-between gap-2">
                <CardDescription>{label}</CardDescription>
                <KpiChangeBadge change={changes[key]} formatDelta={formatDelta} />
              </div>
              <CardTitle className="font-heading text-xl tabular-nums">
                {value === null ? DASHBOARD_COPY.kpis.noMargin : formatValue(value)}
              </CardTitle>
            </CardHeader>
          </Card>
        )
      })}
    </div>
  )
}
