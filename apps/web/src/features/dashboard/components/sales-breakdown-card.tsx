import { formatMxn, type ReportSummary } from "@workspace/contracts"
import { Card, CardContent, CardHeader, CardTitle } from "@workspace/ui/components/card"
import { useId } from "react"
import { CHANNEL_LABELS, PAYMENT_METHOD_LABELS } from "@/features/shared"
import { DASHBOARD_COPY } from "../constants/copy"
import { formatSharePercent } from "../helpers/format-figures"

interface BreakdownRow {
  id: string
  label: string
  salesCents: number
  sharePct: number
}

function BreakdownList({ title, rows }: { title: string; rows: BreakdownRow[] }) {
  const titleId = useId()
  return (
    <div className="flex flex-col gap-2">
      <h3 id={titleId} className="font-heading text-sm font-medium">
        {title}
      </h3>
      <ul aria-labelledby={titleId} className="flex flex-col gap-2">
        {rows.map((row) => (
          <li
            key={row.id}
            aria-label={row.label}
            className="flex items-center justify-between gap-3"
          >
            <div className="flex min-w-0 flex-col">
              <span className="truncate text-sm">{row.label}</span>
              <span className="text-muted-foreground text-xs tabular-nums">
                {formatSharePercent(row.sharePct)}
              </span>
            </div>
            <span className="text-sm font-medium tabular-nums">{formatMxn(row.salesCents)}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

type SalesBreakdownCardProps = Pick<ReportSummary, "byChannel" | "byPaymentMethod">

export function SalesBreakdownCard({ byChannel, byPaymentMethod }: SalesBreakdownCardProps) {
  const channels = byChannel.map((share) => ({
    ...share,
    id: share.channel,
    label: CHANNEL_LABELS[share.channel],
  }))
  const payments = byPaymentMethod.map((share) => ({
    ...share,
    id: share.paymentMethod,
    label: PAYMENT_METHOD_LABELS[share.paymentMethod],
  }))
  return (
    <Card size="sm" className="h-full">
      <CardHeader>
        <CardTitle>{DASHBOARD_COPY.breakdown.title}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <BreakdownList title={DASHBOARD_COPY.breakdown.byChannel} rows={channels} />
        <BreakdownList title={DASHBOARD_COPY.breakdown.byPaymentMethod} rows={payments} />
      </CardContent>
    </Card>
  )
}
