import { Badge } from "@workspace/ui/components/badge"
import { CATALOG_ADMIN_COPY } from "../../constants/copy"

interface PriceRangeCellProps {
  range: string | null
  // A badge under the amount, e.g. "Precio DiDi pendiente"; null for none.
  pendingLabel: string | null
}

export function PriceRangeCell({ range, pendingLabel }: PriceRangeCellProps) {
  return (
    <div className="flex flex-col items-start gap-1">
      <span className="tabular-nums">{range ?? CATALOG_ADMIN_COPY.table.none}</span>
      {pendingLabel === null ? null : <Badge variant="outline">{pendingLabel}</Badge>}
    </div>
  )
}
