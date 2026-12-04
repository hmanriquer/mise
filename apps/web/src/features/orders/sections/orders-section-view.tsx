import { toBusinessDate } from "@workspace/contracts"
import type { ReactNode } from "react"
import { SYNC_PHASE, useClock, useSyncStatus } from "@/features/shared"
import { OrdersFailedAlert, OrdersOfflineAlert } from "../components/orders-alerts"
import { OrdersHeader } from "../components/orders-header"
import { OrdersListCard } from "../components/orders-list-card"
import { OrdersPagination } from "../components/orders-pagination"
import { OrdersToolbar } from "../components/orders-toolbar"
import { exportPeriodLabel } from "../helpers/order-labels"
import { OVERVIEW_STATUS } from "../helpers/orders-overview"
import { resolveOrdersView, searchWithFilters } from "../helpers/orders-view"
import { useOrdersOverview } from "../queries/order-queries"
import type { OrderActions } from "../types/orders-ports"
import type { OrdersSearch } from "../types/orders-search"
import type { ListedPeriod } from "../types/orders-view"
import { OrderDetailSection } from "./order-detail-section"

export interface OrdersSectionViewProps {
  search: OrdersSearch
  onSearchChange: (search: OrdersSearch) => void
  actions: OrderActions
  // The "Exportar CSV" menu for the listed day (#20), composed by the route.
  exportMenu?: (period: ListedPeriod) => ReactNode
}

// /pedidos: the filters and open order live in the URL, so any view can be bookmarked.
export function OrdersSectionView({
  search,
  onSearchChange,
  actions,
  exportMenu,
}: OrdersSectionViewProps) {
  const today = toBusinessDate(useClock().now())
  const offline = useSyncStatus().phase === SYNC_PHASE.offline
  const view = resolveOrdersView(search, today, offline)
  const overview = useOrdersOverview(view)
  const period = { range: { from: view.date, to: view.date }, label: exportPeriodLabel(view) }

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 p-6">
      <OrdersHeader totals={overview.totals} />
      <OrdersToolbar
        view={view}
        onFiltersChange={(changes) => onSearchChange(searchWithFilters(search, changes))}
        exportMenu={exportMenu?.(period)}
      />
      {offline ? <OrdersOfflineAlert /> : null}
      {overview.status === OVERVIEW_STATUS.failed ? (
        <OrdersFailedAlert onRetry={overview.refetch} />
      ) : null}
      <OrdersListCard
        loading={overview.status === OVERVIEW_STATUS.loading}
        rows={overview.rows}
        selectedId={search.pedido}
        onOpen={(orderId) => onSearchChange({ ...search, pedido: orderId })}
      />
      <OrdersPagination
        page={view.page}
        totalPages={overview.totalPages}
        onPageChange={(page) => onSearchChange({ ...search, page })}
      />
      {search.pedido === undefined ? null : (
        <OrderDetailSection
          orderId={search.pedido}
          view={view}
          actions={actions}
          onClose={() => onSearchChange({ ...search, pedido: undefined })}
        />
      )}
    </div>
  )
}
