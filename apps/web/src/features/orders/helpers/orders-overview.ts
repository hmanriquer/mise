import { FIRST_PAGE, type OrderListResponse } from "@workspace/contracts"
import type { LocalOrder } from "@/features/sync"
import type { OrderRow, OrdersTotals, OrdersView } from "../types/orders-view"
import { listRows, localRows, queuedRows, serverIds, serverRows } from "./order-rows"
import { offlineTotals, onlineTotals } from "./orders-totals"
import { isTodayView, totalsFilters } from "./orders-view"

export const OVERVIEW_STATUS = {
  loading: "loading",
  ready: "ready",
  // The server list failed: today still shows this device's sales.
  failed: "failed",
} as const

export type OverviewStatus = (typeof OVERVIEW_STATUS)[keyof typeof OVERVIEW_STATUS]

export interface OrdersOverview {
  status: OverviewStatus
  rows: OrderRow[]
  totals: OrdersTotals | null
  totalPages: number
}

export interface OverviewSources {
  view: OrdersView
  // This device's sales of today; empty for other dates.
  local: LocalOrder[]
  server: { failed: boolean; data: OrderListResponse | undefined }
}

const SINGLE_PAGE = 1

function deviceOnly(view: OrdersView, local: LocalOrder[]): Omit<OrdersOverview, "status"> {
  return {
    rows: localRows(local, view.filters),
    totals: offlineTotals(localRows(local, totalsFilters(view.filters))),
    totalPages: SINGLE_PAGE,
  }
}

function merged(view: OrdersView, local: LocalOrder[], data: OrderListResponse): OrdersOverview {
  // Queued sales are the newest, so they go on the first page only.
  const firstPage = view.page === FIRST_PAGE
  const queued = queuedRows(local, totalsFilters(view.filters), serverIds(data.items))
  return {
    status: OVERVIEW_STATUS.ready,
    rows: firstPage
      ? listRows(data.items, local, view.filters)
      : serverRows(data.items, local, view.filters),
    totals: onlineTotals(data.totals, queued),
    totalPages: data.totalPages,
  }
}

// What Pedidos lists: offline only this device's sales; online the server's page with this
// device's queued sales on top.
export function buildOrdersOverview({ view, local, server }: OverviewSources): OrdersOverview {
  const todayLocal = isTodayView(view) ? local : []
  if (view.offline) {
    return { status: OVERVIEW_STATUS.ready, ...deviceOnly(view, todayLocal) }
  }
  if (server.data !== undefined) {
    return merged(view, todayLocal, server.data)
  }
  if (server.failed) {
    return { status: OVERVIEW_STATUS.failed, ...deviceOnly(view, todayLocal) }
  }
  return { status: OVERVIEW_STATUS.loading, rows: [], totals: null, totalPages: SINGLE_PAGE }
}
