import { Skeleton } from "@workspace/ui/components/skeleton"
import { DASHBOARD_COPY } from "../constants/copy"

const KPI_PLACEHOLDERS = ["sales", "expenses", "cost", "margin", "flow", "orders", "ticket"]

export function DashboardSkeleton() {
  return (
    <div className="flex flex-col gap-3" role="status" aria-label={DASHBOARD_COPY.loading}>
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {KPI_PLACEHOLDERS.map((kpi) => (
          <Skeleton key={kpi} className="h-21 rounded-2xl" />
        ))}
      </div>
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.4fr)_minmax(16rem,0.8fr)]">
        <Skeleton className="h-72 rounded-2xl" />
        <Skeleton className="h-72 rounded-2xl" />
      </div>
    </div>
  )
}
