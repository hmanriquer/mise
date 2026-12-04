import { ArrowRight01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { createColumnHelper, tableFeatures } from "@tanstack/react-table"
import { CHANNEL, formatMxn } from "@workspace/contracts"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"
import { CHANNEL_LABELS, formatClockTime, PAYMENT_METHOD_LABELS } from "@/features/shared"
import { ORDERS_COPY } from "../../constants/copy"
import type { OrderRow } from "../../types/orders-view"
import { OrderStatusCell } from "./order-status-cell"

const COPY = ORDERS_COPY.table
// Core only: the server sorts and pages, so the table just lays the rows out.
export const ORDER_TABLE_FEATURES = tableFeatures({})
const column = createColumnHelper<typeof ORDER_TABLE_FEATURES, OrderRow>()

export const RIGHT_ALIGNED_COLUMN = "total"
export const OPEN_COLUMN = "open"

// Folio, hora, canal, pago, total and estado, as in the v2 mock; the last cell opens the sheet.
export function buildOrderColumns(onOpen: (orderId: string) => void) {
  return column.columns([
    column.accessor("folio", {
      header: COPY.folio,
      cell: (info) => <span className="font-medium tabular-nums">{info.getValue()}</span>,
    }),
    column.accessor("soldAt", {
      header: COPY.time,
      cell: (info) => <span className="tabular-nums">{formatClockTime(info.getValue())}</span>,
    }),
    column.accessor("channel", {
      header: COPY.channel,
      cell: (info) => (
        <Badge variant={info.getValue() === CHANNEL.didiFood ? "secondary" : "outline"}>
          {CHANNEL_LABELS[info.getValue()]}
        </Badge>
      ),
    }),
    column.accessor("paymentMethod", {
      header: COPY.payment,
      cell: (info) => PAYMENT_METHOD_LABELS[info.getValue()],
    }),
    column.accessor("totalCents", {
      id: RIGHT_ALIGNED_COLUMN,
      header: COPY.total,
      cell: (info) => (
        <span
          className={cn(
            "font-medium tabular-nums",
            info.row.original.voidedAt !== null && "text-muted-foreground line-through",
          )}
        >
          {formatMxn(info.getValue())}
        </span>
      ),
    }),
    column.display({
      id: "status",
      header: COPY.status,
      cell: (info) => <OrderStatusCell row={info.row.original} />,
    }),
    column.display({
      id: OPEN_COLUMN,
      header: () => <span className="sr-only">{COPY.openColumn}</span>,
      cell: (info) => (
        <Button
          variant="ghost"
          size="icon"
          className="min-h-11 min-w-11"
          aria-label={COPY.open(info.row.original.folio)}
          onClick={(event) => {
            event.stopPropagation()
            onOpen(info.row.original.id)
          }}
        >
          <HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} />
        </Button>
      ),
    }),
  ])
}
