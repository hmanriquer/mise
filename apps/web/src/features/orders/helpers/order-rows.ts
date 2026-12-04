import { ORDER_STATUS, type OrderStatus, type OrderSummary } from "@workspace/contracts"
import { LOCAL_ORDER_SYNC_STATE, type LocalOrder } from "@/features/sync"
import type { OrderFilters, OrderRow } from "../types/orders-view"

// Local sales carry no server flags: the server sets price_drift and clock_skew when it accepts them.
const NO_FLAGS: OrderSummary["flags"] = []

const MATCHES_STATUS: Record<OrderStatus, (row: OrderRow) => boolean> = {
  [ORDER_STATUS.all]: () => true,
  [ORDER_STATUS.active]: (row) => row.voidedAt === null,
  [ORDER_STATUS.voided]: (row) => row.voidedAt !== null,
}

function matches(row: OrderRow, { channel, paymentMethod, status }: OrderFilters): boolean {
  return (
    (channel === undefined || row.channel === channel) &&
    (paymentMethod === undefined || row.paymentMethod === paymentMethod) &&
    MATCHES_STATUS[status](row)
  )
}

function newestFirst(rows: OrderRow[]): OrderRow[] {
  return [...rows].sort((first, second) => second.soldAt - first.soldAt)
}

function toOrderRow({ id, folio, order, sync, voidedAt }: LocalOrder): OrderRow {
  return {
    id,
    folio,
    businessDate: order.businessDate,
    soldAt: order.soldAt,
    channel: order.channel,
    paymentMethod: order.paymentMethod,
    totalCents: order.totalCents,
    flags: NO_FLAGS,
    voidedAt,
    queued: sync.state !== LOCAL_ORDER_SYNC_STATE.synced,
  }
}

// A void queued on this device shows before the server has it.
function withLocalVoid(summary: OrderSummary, local: LocalOrder | undefined): OrderRow {
  const voidedAt = summary.voidedAt ?? local?.voidedAt ?? null
  return { ...summary, voidedAt, queued: false }
}

// Every sale this device made that day, as the offline list shows them.
export function localRows(local: LocalOrder[], filters: OrderFilters): OrderRow[] {
  return newestFirst(local.map(toOrderRow).filter((row) => matches(row, filters)))
}

// Sales still in the outbox, which the server's list and totals do not have yet.
export function queuedRows(
  local: LocalOrder[],
  filters: OrderFilters,
  onServer: ReadonlySet<string>,
): OrderRow[] {
  return localRows(local, filters).filter((row) => row.queued && !onServer.has(row.id))
}

export function serverIds(server: OrderSummary[]): ReadonlySet<string> {
  return new Set(server.map((summary) => summary.id))
}

// The server's page as it stands on this device.
export function serverRows(
  server: OrderSummary[],
  local: LocalOrder[],
  filters: OrderFilters,
): OrderRow[] {
  const localById = new Map(local.map((order) => [order.id, order]))
  return server
    .map((summary) => withLocalVoid(summary, localById.get(summary.id)))
    .filter((row) => matches(row, filters))
}

// Today's first page online: the server's page with this device's queued sales on top.
export function listRows(
  server: OrderSummary[],
  local: LocalOrder[],
  filters: OrderFilters,
): OrderRow[] {
  const queued = queuedRows(local, filters, serverIds(server))
  return newestFirst([...serverRows(server, local, filters), ...queued])
}
