import { formatMxn } from "@workspace/contracts"
import { Separator } from "@workspace/ui/components/separator"
import { cn } from "@workspace/ui/lib/utils"
import { ORDERS_COPY } from "../../constants/copy"
import type { OrderDetailView } from "../../types/orders-view"
import { DetailRow } from "./detail-row"

const COPY = ORDERS_COPY.detail
const VOIDED_AMOUNT_CLASS = "text-muted-foreground line-through"

type LinesOrder = Pick<
  OrderDetailView,
  "items" | "totalCents" | "cashReceivedCents" | "changeCents" | "estimatedCostCents" | "voidedAt"
>

// The lines as sold (snapshot prices), the total and, for cash, what was received.
export function OrderDetailLines({ order }: { order: LinesOrder }) {
  const voided = order.voidedAt !== null
  return (
    <section className="flex flex-col gap-3">
      <h3 className="font-heading text-sm font-medium">{COPY.lines}</h3>
      {order.items.map((line) => (
        <div key={line.lineNumber} className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm font-medium">{COPY.lineCount(line.quantity, line.productName)}</p>
            {line.variantLabel === line.productName ? null : (
              <p className="text-muted-foreground text-xs">{line.variantLabel}</p>
            )}
            <p className="text-muted-foreground text-xs tabular-nums">
              {COPY.unitPrice(line.quantity, formatMxn(line.unitPriceCents))}
            </p>
          </div>
          <span className={cn("text-sm tabular-nums", voided && VOIDED_AMOUNT_CLASS)}>
            {formatMxn(line.lineTotalCents)}
          </span>
        </div>
      ))}
      <Separator />
      <div className={cn("flex items-center justify-between gap-3", voided && VOIDED_AMOUNT_CLASS)}>
        <span className="text-muted-foreground text-sm">{COPY.total}</span>
        <span className="font-heading text-xl font-semibold tabular-nums">
          {formatMxn(order.totalCents)}
        </span>
      </div>
      {order.cashReceivedCents === null ? null : (
        <DetailRow label={COPY.received} value={formatMxn(order.cashReceivedCents)} />
      )}
      {order.changeCents === null ? null : (
        <DetailRow label={COPY.change} value={formatMxn(order.changeCents)} />
      )}
      <DetailRow
        label={COPY.estimatedCost}
        value={
          order.estimatedCostCents === null ? COPY.costUnknown : formatMxn(order.estimatedCostCents)
        }
      />
    </section>
  )
}
