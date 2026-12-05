import { CHANNEL } from "@workspace/contracts"
import { Badge } from "@workspace/ui/components/badge"
import { SheetDescription, SheetHeader, SheetTitle } from "@workspace/ui/components/sheet"
import {
  CHANNEL_LABELS,
  DESTRUCTIVE_OUTLINE_CLASS,
  formatClockTime,
  formatDayAndMonth,
  PAYMENT_METHOD_LABELS,
} from "@/features/shared"
import { ORDERS_COPY } from "../../constants/copy"
import type { OrderDetailView } from "../../types/orders-view"

const COPY = ORDERS_COPY.detail

type HeaderOrder = Pick<
  OrderDetailView,
  "folio" | "soldAt" | "deviceCode" | "channel" | "paymentMethod" | "voidedAt"
>

export function OrderDetailHeader({ order }: { order: HeaderOrder }) {
  return (
    <SheetHeader className="gap-2 pr-14">
      <SheetTitle className="font-heading text-xl">{COPY.title(order.folio)}</SheetTitle>
      <SheetDescription>
        {COPY.meta(
          formatDayAndMonth(order.soldAt),
          formatClockTime(order.soldAt),
          COPY.device(order.deviceCode),
        )}
      </SheetDescription>
      <div className="flex flex-wrap gap-1.5">
        <Badge variant={order.channel === CHANNEL.didiFood ? "secondary" : "outline"}>
          {CHANNEL_LABELS[order.channel]}
        </Badge>
        <Badge variant="outline">{PAYMENT_METHOD_LABELS[order.paymentMethod]}</Badge>
        {order.voidedAt === null ? null : (
          <Badge variant="outline" className={DESTRUCTIVE_OUTLINE_CLASS}>
            {ORDERS_COPY.status.voided}
          </Badge>
        )}
      </div>
    </SheetHeader>
  )
}
