import type { ReactNode } from "react"
import { ORDERS_COPY } from "../constants/copy"
import { ANY, CHANNEL_OPTIONS, PAYMENT_OPTIONS, STATUS_OPTIONS } from "../constants/filter-options"
import { dateFilterLabel } from "../helpers/order-labels"
import type { OrdersSearch } from "../types/orders-search"
import type { OrdersView } from "../types/orders-view"
import { LockedDateButton, OrderDatePicker } from "./order-date-picker"
import { OrderFilterSelect } from "./order-filter-select"

interface OrdersToolbarProps {
  view: OrdersView
  onFiltersChange: (changes: OrdersSearch) => void
  // The "Exportar CSV" menu, placed by the route (#20).
  exportMenu?: ReactNode
}

function fromAny<Value extends string>(value: Value | typeof ANY): Value | undefined {
  return value === ANY ? undefined : value
}

export function OrdersToolbar({ view, onFiltersChange, exportMenu }: OrdersToolbarProps) {
  const { filters } = view
  return (
    <div className="flex flex-wrap items-center gap-2">
      {view.offline ? (
        <LockedDateButton />
      ) : (
        <OrderDatePicker
          label={dateFilterLabel(view)}
          selected={view.date}
          today={view.today}
          onDatePick={(date) => onFiltersChange({ date })}
        />
      )}
      <OrderFilterSelect
        label={ORDERS_COPY.filters.channel}
        value={filters.channel ?? ANY}
        options={CHANNEL_OPTIONS}
        onValueChange={(channel) => onFiltersChange({ channel: fromAny(channel) })}
      />
      <OrderFilterSelect
        label={ORDERS_COPY.filters.payment}
        value={filters.paymentMethod ?? ANY}
        options={PAYMENT_OPTIONS}
        onValueChange={(method) => onFiltersChange({ paymentMethod: fromAny(method) })}
      />
      <OrderFilterSelect
        label={ORDERS_COPY.filters.status}
        value={filters.status}
        options={STATUS_OPTIONS}
        onValueChange={(status) => onFiltersChange({ status })}
      />
      {exportMenu === undefined ? null : <div className="ml-auto">{exportMenu}</div>}
    </div>
  )
}
