import {
  Alert02Icon,
  Clock01Icon,
  CloudSavingDone01Icon,
  CloudUploadIcon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { ORDER_FLAG, type OrderFlag } from "@workspace/contracts"
import { Badge } from "@workspace/ui/components/badge"
import { DESTRUCTIVE_OUTLINE_CLASS } from "@/features/shared"
import { ORDERS_COPY } from "../../constants/copy"
import type { OrderRow } from "../../types/orders-view"

const COPY = ORDERS_COPY.status

const FLAG_BADGES: Record<OrderFlag, { label: string; icon: typeof Alert02Icon }> = {
  [ORDER_FLAG.priceDrift]: { label: COPY.priceDrift, icon: Alert02Icon },
  [ORDER_FLAG.clockSkew]: { label: COPY.clockSkew, icon: Clock01Icon },
}

function SyncState({ row }: { row: OrderRow }) {
  if (row.voidedAt !== null) {
    return (
      <Badge variant="outline" className={DESTRUCTIVE_OUTLINE_CLASS}>
        {COPY.voided}
      </Badge>
    )
  }
  if (row.queued) {
    return (
      <Badge variant="outline">
        <HugeiconsIcon icon={CloudUploadIcon} strokeWidth={2} data-icon="inline-start" />
        {COPY.pending}
      </Badge>
    )
  }
  return (
    <span className="text-muted-foreground inline-flex items-center gap-1 text-xs">
      <HugeiconsIcon icon={CloudSavingDone01Icon} strokeWidth={2} className="size-3.5" />
      {COPY.synced}
    </span>
  )
}

// Synced, Pendiente or Anulado, plus the server's flags ("Precio distinto", "Hora adelantada").
export function OrderStatusCell({ row }: { row: OrderRow }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <SyncState row={row} />
      {row.flags.map((flag) => (
        <Badge key={flag} variant="secondary">
          <HugeiconsIcon icon={FLAG_BADGES[flag].icon} strokeWidth={2} data-icon="inline-start" />
          {FLAG_BADGES[flag].label}
        </Badge>
      ))}
    </div>
  )
}
