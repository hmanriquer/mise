import { type BusinessDate, formatMxn } from "@workspace/contracts"
import { formatDayAndMonth } from "@/features/shared"
import { ORDERS_COPY } from "../constants/copy"
import type { OrdersTotals, OrdersView } from "../types/orders-view"
import { isTodayView } from "./orders-view"

const DATE_LOCALE = "es-MX"
// Noon UTC is 06:00 in Mexico City, so the business date keeps its day.
const MIDDAY_UTC_TIME = "T12:00:00.000Z"
const COPY = ORDERS_COPY

function lowerFirst(text: string): string {
  return text.charAt(0).toLocaleLowerCase(DATE_LOCALE) + text.slice(1)
}

// "Viernes 20 de noviembre"
function dayOf(date: BusinessDate): string {
  return formatDayAndMonth(Date.parse(`${date}${MIDDAY_UTC_TIME}`))
}

// "Hoy · viernes 20 de noviembre" or "Jueves 19 de noviembre".
export function dateFilterLabel(view: OrdersView): string {
  const day = dayOf(view.date)
  return isTodayView(view) ? COPY.filters.today(lowerFirst(day)) : day
}

// "hoy, viernes 20 de noviembre", after "Periodo: " in the Exportar CSV menu.
export function exportPeriodLabel(view: OrdersView): string {
  const day = lowerFirst(dayOf(view.date))
  return isTodayView(view) ? COPY.exportPeriod.today(day) : day
}

// "18 pedidos · $2,480.00 en ventas · 1 anulado ($45.00) no cuenta en los totales · 3 en cola"
export function describeTotals(totals: OrdersTotals): string {
  const parts = [
    COPY.summary.orders(totals.orderCount),
    COPY.summary.sales(formatMxn(totals.salesCents)),
  ]
  if (totals.voidedCount > 0) {
    parts.push(COPY.summary.voided(totals.voidedCount, formatMxn(totals.voidedCents)))
  }
  if (totals.queuedCount > 0) {
    parts.push(COPY.summary.queued(totals.queuedCount))
  }
  return parts.join(COPY.summary.separator)
}
