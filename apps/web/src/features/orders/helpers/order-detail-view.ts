import type { OrderDetail } from "@workspace/contracts"
import type { TicketOrder } from "@/features/printing"
import type { LocalOrder } from "@/features/sync"
import type { OrderDetailView } from "../types/orders-view"

const FIRST_LINE_NUMBER = 1

export const DETAIL_STATUS = {
  loading: "loading",
  ready: "ready",
  unavailable: "unavailable",
} as const

export type DetailState =
  | { status: typeof DETAIL_STATUS.loading }
  | { status: typeof DETAIL_STATUS.unavailable }
  | { status: typeof DETAIL_STATUS.ready; detail: OrderDetailView }

export interface DetailSources {
  // `unavailable` when the request failed or cannot be made (offline).
  server: { unavailable: boolean; data: OrderDetail | undefined }
  local: LocalOrder | undefined
  // This device's code, for its own sales; null until the device is known.
  deviceCode: string | null
}

// Offline, or before it syncs, a sale of this device is read from its own record.
export function localDetailView(local: LocalOrder, deviceCode: string): OrderDetailView {
  const { order } = local
  return {
    id: local.id,
    folio: local.folio,
    businessDate: order.businessDate,
    soldAt: order.soldAt,
    channel: order.channel,
    paymentMethod: order.paymentMethod,
    totalCents: order.totalCents,
    flags: [],
    voidedAt: local.voidedAt,
    voidReason: local.voidReason,
    deviceCode,
    items: order.items.map((item, index) => ({ ...item, lineNumber: index + FIRST_LINE_NUMBER })),
    estimatedCostCents: order.estimatedCostCents,
    cashReceivedCents: order.cashReceivedCents,
    changeCents: order.changeCents,
    externalRef: order.externalRef,
    customerName: order.customerName,
    note: order.note,
  }
}

// A void queued on this device shows before the server has it.
export function withLocalVoid(
  detail: OrderDetailView,
  local: LocalOrder | undefined,
): OrderDetailView {
  if (detail.voidedAt !== null || local === undefined || local.voidedAt === null) {
    return detail
  }
  return { ...detail, voidedAt: local.voidedAt, voidReason: local.voidReason }
}

// What the tickets need to print the sale again; the ticket says "REIMPRESIÓN".
export function toReprintOrder(detail: OrderDetailView): TicketOrder {
  return {
    folio: detail.folio,
    channel: detail.channel,
    paymentMethod: detail.paymentMethod,
    items: detail.items,
    totalCents: detail.totalCents,
    cashReceivedCents: detail.cashReceivedCents,
    changeCents: detail.changeCents,
    externalRef: detail.externalRef,
    customerName: detail.customerName,
    note: detail.note,
    soldAt: detail.soldAt,
  }
}

// The server's detail has the flags; this device's own record shows at once and works offline.
export function pickOrderDetail({ server, local, deviceCode }: DetailSources): DetailState {
  if (server.data !== undefined) {
    return { status: DETAIL_STATUS.ready, detail: withLocalVoid(server.data, local) }
  }
  if (local !== undefined && deviceCode !== null) {
    return { status: DETAIL_STATUS.ready, detail: localDetailView(local, deviceCode) }
  }
  return { status: server.unavailable ? DETAIL_STATUS.unavailable : DETAIL_STATUS.loading }
}
