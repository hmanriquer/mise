import {
  type BusinessDate,
  FIRST_PAGE,
  ORDER_STATUS,
  type OrderListQuery,
} from "@workspace/contracts"
import type { OrdersSearch } from "../types/orders-search"
import type { OrderFilters, OrdersView } from "../types/orders-view"

// Today unless the URL asks for a past date; offline only today exists.
function dateOf(search: OrdersSearch, today: BusinessDate, offline: boolean): BusinessDate {
  if (offline || search.date === undefined || search.date > today) {
    return today
  }
  return search.date
}

export function resolveOrdersView(
  search: OrdersSearch,
  today: BusinessDate,
  offline: boolean,
): OrdersView {
  return {
    date: dateOf(search, today, offline),
    today,
    filters: {
      channel: search.channel,
      paymentMethod: search.paymentMethod,
      status: search.status ?? ORDER_STATUS.all,
    },
    page: offline ? FIRST_PAGE : (search.page ?? FIRST_PAGE),
    offline,
  }
}

export function isTodayView(view: OrdersView): boolean {
  return view.date === view.today
}

export function toListQuery({ date, filters, page }: OrdersView): OrderListQuery {
  return { from: date, to: date, ...filters, page }
}

// Totals ignore the status filter: voided orders are always reported apart.
export function totalsFilters(filters: OrderFilters): OrderFilters {
  return { ...filters, status: ORDER_STATUS.all }
}

// A new filter or date starts over at the first page; the open order stays open.
export function searchWithFilters(search: OrdersSearch, changes: OrdersSearch): OrdersSearch {
  return { ...search, ...changes, page: undefined }
}
