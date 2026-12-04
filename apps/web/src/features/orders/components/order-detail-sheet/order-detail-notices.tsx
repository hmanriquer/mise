import { Alert02Icon, Cancel01Icon, Clock01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { ORDER_FLAG, type OrderFlag } from "@workspace/contracts"
import { Alert, AlertDescription, AlertTitle } from "@workspace/ui/components/alert"
import { formatClockTime } from "@/features/shared"
import { ORDERS_COPY } from "../../constants/copy"
import type { OrderDetailView } from "../../types/orders-view"

const COPY = ORDERS_COPY.detail

const FLAG_NOTICES: Record<OrderFlag, { title: string; body: string; icon: typeof Alert02Icon }> = {
  [ORDER_FLAG.priceDrift]: {
    title: COPY.priceDriftTitle,
    body: COPY.priceDriftBody,
    icon: Alert02Icon,
  },
  [ORDER_FLAG.clockSkew]: {
    title: COPY.clockSkewTitle,
    body: COPY.clockSkewBody,
    icon: Clock01Icon,
  },
}

function VoidedNotice({ voidedAt, reason }: { voidedAt: number; reason: string | null }) {
  return (
    <Alert variant="destructive" className="bg-background">
      <HugeiconsIcon icon={Cancel01Icon} strokeWidth={2} />
      <AlertTitle>{COPY.voidedTitle(formatClockTime(voidedAt))}</AlertTitle>
      <AlertDescription>
        <p>{COPY.voidedBody}</p>
        {reason === null ? null : (
          <p>
            <span className="font-medium">{COPY.voidReason}</span> {reason}
          </p>
        )}
      </AlertDescription>
    </Alert>
  )
}

type NoticeOrder = Pick<OrderDetailView, "flags" | "voidedAt" | "voidReason">

// The void first, then what the server flagged, each explained in es-MX.
export function OrderDetailNotices({ order }: { order: NoticeOrder }) {
  return (
    <>
      {order.voidedAt === null ? null : (
        <VoidedNotice voidedAt={order.voidedAt} reason={order.voidReason} />
      )}
      {order.flags.map((flag) => (
        <Alert key={flag}>
          <HugeiconsIcon icon={FLAG_NOTICES[flag].icon} strokeWidth={2} />
          <AlertTitle>{FLAG_NOTICES[flag].title}</AlertTitle>
          <AlertDescription>{FLAG_NOTICES[flag].body}</AlertDescription>
        </Alert>
      ))}
    </>
  )
}
