import { Skeleton } from "@workspace/ui/components/skeleton"
import { ORDERS_COPY } from "../constants/copy"
import { describeTotals } from "../helpers/order-labels"
import type { OrdersTotals } from "../types/orders-view"

// Same heading block as Inicio and Tablero; the subtitle is the server's totals for the day.
export function OrdersHeader({ totals }: { totals: OrdersTotals | null }) {
  return (
    <div className="flex flex-col gap-1">
      <h1 className="font-heading text-2xl font-semibold">{ORDERS_COPY.title}</h1>
      {totals === null ? (
        <Skeleton className="h-5 w-80" />
      ) : (
        <p className="text-muted-foreground text-sm">{describeTotals(totals)}</p>
      )}
    </div>
  )
}
