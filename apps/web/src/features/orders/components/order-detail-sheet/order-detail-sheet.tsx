import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@workspace/ui/components/sheet"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { ORDERS_COPY } from "../../constants/copy"
import { DETAIL_STATUS, type DetailState } from "../../helpers/order-detail-view"
import type { OrderDetailView } from "../../types/orders-view"
import { OrderDetailExtras } from "./order-detail-extras"
import {
  type OrderDetailActions,
  OrderDetailFooter,
  VoidedOrderFooter,
} from "./order-detail-footer"
import { OrderDetailHeader } from "./order-detail-header"
import { OrderDetailLines } from "./order-detail-lines"
import { OrderDetailNotices } from "./order-detail-notices"

const COPY = ORDERS_COPY.detail

interface OrderDetailSheetProps {
  state: DetailState
  onClose: () => void
  actions: OrderDetailActions
}

function OrderDetailBody({
  order,
  actions,
}: {
  order: OrderDetailView
  actions: OrderDetailActions
}) {
  return (
    <>
      <OrderDetailHeader order={order} />
      <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-6">
        <OrderDetailNotices order={order} />
        <OrderDetailLines order={order} />
        <OrderDetailExtras order={order} />
      </div>
      {order.voidedAt === null ? (
        <OrderDetailFooter order={order} actions={actions} />
      ) : (
        <VoidedOrderFooter />
      )}
    </>
  )
}

// Loading, or an order this device cannot read (offline and not its own, or a failed request).
function OrderDetailPlaceholder({ loading }: { loading: boolean }) {
  return (
    <SheetHeader className="gap-4">
      <SheetTitle className="font-heading text-xl">
        {loading ? COPY.loading : ORDERS_COPY.failure.detail}
      </SheetTitle>
      {loading ? <Skeleton className="h-40 w-full" /> : null}
    </SheetHeader>
  )
}

// A sheet on the right on PC and tablet: lots to read, next to the list (v2 mocks).
export function OrderDetailSheet({ state, onClose, actions }: OrderDetailSheetProps) {
  return (
    <Sheet
      open
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <SheetContent className="w-full data-[side=right]:sm:max-w-md">
        {state.status === DETAIL_STATUS.ready ? (
          <OrderDetailBody order={state.detail} actions={actions} />
        ) : (
          <OrderDetailPlaceholder loading={state.status === DETAIL_STATUS.loading} />
        )}
      </SheetContent>
    </Sheet>
  )
}
