import {
  CHANNEL,
  createUuidV7,
  FIRST_PAGE,
  formatFolio,
  ORDERS_PAGE_SIZE,
  type OrderCreatedEvent,
  type OrderDetail,
  type OrderItemSnapshot,
  type OrderListResponse,
  type OrderListTotals,
  type OrderSummary,
  PAYMENT_METHOD,
  SYNC_EVENT_TYPE,
} from "@workspace/contracts"
import { LOCAL_ORDER_SYNC_STATE, type LocalOrder } from "@/features/sync"

// Friday 20 November 2026 in Mexico City; the evening sales are already Saturday in UTC.
export const TODAY = "2026-11-20"
export const YESTERDAY = "2026-11-19"
export const NOW = Date.parse("2026-11-21T03:50:00.000Z")
export const DEVICE_CODE = "A"
const MINUTE_MS = 60_000

// Random bits keep every order's id distinct.
export function orderId(): string {
  return createUuidV7(NOW)
}

export function soldMinutesAgo(minutes: number): number {
  return NOW - minutes * MINUTE_MS
}

export function buildItem(overrides: Partial<OrderItemSnapshot> = {}): OrderItemSnapshot {
  return {
    variantId: "banderilla-sencilla-combinada",
    productName: "Banderilla",
    variantLabel: "Sencilla · Combinada",
    quantity: 2,
    unitPriceCents: 3500,
    lineTotalCents: 7000,
    unitCostCents: null,
    note: null,
    ...overrides,
  }
}

export function buildEvent(overrides: Partial<OrderCreatedEvent> = {}): OrderCreatedEvent {
  return {
    type: SYNC_EVENT_TYPE.orderCreated,
    id: orderId(),
    deviceId: "device-a",
    payloadHash: "0".repeat(64),
    folioSeq: 43,
    businessDate: TODAY,
    channel: CHANNEL.counter,
    paymentMethod: PAYMENT_METHOD.cash,
    items: [buildItem()],
    totalCents: 7000,
    estimatedCostCents: null,
    cashReceivedCents: 10000,
    changeCents: 3000,
    externalRef: null,
    customerName: null,
    note: null,
    soldAt: soldMinutesAgo(5),
    ...overrides,
  }
}

type LocalOverrides = Partial<Omit<LocalOrder, "order">> & { order?: Partial<OrderCreatedEvent> }

// A sale made on this device, still queued unless `sync` says otherwise.
export function buildLocalOrder({ order, ...overrides }: LocalOverrides = {}): LocalOrder {
  const event = buildEvent(order)
  return {
    id: event.id,
    businessDate: event.businessDate,
    folio: formatFolio(DEVICE_CODE, event.folioSeq),
    order: event,
    sync: { state: LOCAL_ORDER_SYNC_STATE.pending },
    voidedAt: null,
    voidReason: null,
    ...overrides,
  }
}

export function buildSummary(overrides: Partial<OrderSummary> = {}): OrderSummary {
  return {
    id: orderId(),
    folio: "A-042",
    businessDate: TODAY,
    soldAt: soldMinutesAgo(36),
    channel: CHANNEL.counter,
    paymentMethod: PAYMENT_METHOD.cash,
    totalCents: 8500,
    flags: [],
    voidedAt: null,
    ...overrides,
  }
}

export function buildDetail(overrides: Partial<OrderDetail> = {}): OrderDetail {
  const summary = buildSummary({ folio: "A-039", totalCents: 12000 })
  return {
    ...summary,
    deviceId: "device-a",
    deviceCode: DEVICE_CODE,
    items: [
      { ...buildItem(), lineNumber: 1 },
      {
        ...buildItem({
          variantId: "malteada",
          productName: "Malteada",
          variantLabel: "Malteada",
          quantity: 1,
          unitPriceCents: 5000,
          lineTotalCents: 5000,
        }),
        lineNumber: 2,
      },
    ],
    estimatedCostCents: 4100,
    cashReceivedCents: 20000,
    changeCents: 8000,
    externalRef: null,
    customerName: "Mariana",
    note: "Una sin chile",
    receivedAt: summary.soldAt,
    voidReason: null,
    ...overrides,
  }
}

export const NO_TOTALS: OrderListTotals = {
  orderCount: 0,
  salesCents: 0,
  voidedCount: 0,
  voidedCents: 0,
}

export function listResponse(
  items: OrderSummary[],
  totals: OrderListTotals = NO_TOTALS,
  page = FIRST_PAGE,
): OrderListResponse {
  const totalItems = Math.max(items.length, totals.orderCount + totals.voidedCount)
  return {
    page,
    pageSize: ORDERS_PAGE_SIZE,
    totalItems,
    totalPages: Math.ceil(totalItems / ORDERS_PAGE_SIZE),
    items,
    totals,
  }
}
