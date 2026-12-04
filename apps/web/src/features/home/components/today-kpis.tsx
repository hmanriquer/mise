import { formatMxn } from "@workspace/contracts"
import { Card, CardDescription, CardHeader, CardTitle } from "@workspace/ui/components/card"
import { HOME_COPY } from "../constants/copy"
import type { TodaySummary } from "../types/today"

function Kpi({ label, value }: { label: string; value: string }) {
  return (
    <Card size="sm" role="group" aria-label={label}>
      <CardHeader>
        <CardDescription>{label}</CardDescription>
        <CardTitle className="font-heading text-2xl tabular-nums">{value}</CardTitle>
      </CardHeader>
    </Card>
  )
}

export function TodayKpis({ totals }: { totals: TodaySummary }) {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      <Kpi label={HOME_COPY.kpis.sales} value={formatMxn(totals.salesCents)} />
      <Kpi label={HOME_COPY.kpis.orders} value={String(totals.orderCount)} />
      <Kpi label={HOME_COPY.kpis.averageTicket} value={formatMxn(totals.averageTicketCents)} />
    </div>
  )
}
