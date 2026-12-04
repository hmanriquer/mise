import {
  type ExpenseCreatedEvent,
  formatFolio,
  type OrderCreatedEvent,
  type OrderFlag,
  type OrderVoidedEvent,
} from "@workspace/contracts"
import type { ExpenseRow, OrderItemRow, OrderRow, OrderVoidRow } from "../types/sync-rows"

const FIRST_LINE_NUMBER = 1

type OrderRowContext = { deviceCode: string; flags: OrderFlag[]; receivedAt: number }

export function toOrderRow(event: OrderCreatedEvent, context: OrderRowContext): OrderRow {
  return {
    id: event.id,
    deviceId: event.deviceId,
    folioSeq: event.folioSeq,
    // The server derives the folio from the registered code, never from the client.
    folio: formatFolio(context.deviceCode, event.folioSeq),
    businessDate: event.businessDate,
    channel: event.channel,
    paymentMethod: event.paymentMethod,
    totalCents: event.totalCents,
    estimatedCostCents: event.estimatedCostCents,
    cashReceivedCents: event.cashReceivedCents,
    changeCents: event.changeCents,
    externalRef: event.externalRef,
    customerName: event.customerName,
    note: event.note,
    flags: JSON.stringify(context.flags),
    soldAt: event.soldAt,
    receivedAt: context.receivedAt,
    payloadHash: event.payloadHash,
  }
}

export function toOrderItemRows(event: OrderCreatedEvent): OrderItemRow[] {
  return event.items.map((item, index) => ({
    orderId: event.id,
    lineNumber: index + FIRST_LINE_NUMBER,
    variantId: item.variantId,
    productName: item.productName,
    variantLabel: item.variantLabel,
    quantity: item.quantity,
    unitPriceCents: item.unitPriceCents,
    lineTotalCents: item.lineTotalCents,
    unitCostCents: item.unitCostCents,
    note: item.note,
  }))
}

export function toOrderVoidRow(event: OrderVoidedEvent, receivedAt: number): OrderVoidRow {
  return {
    id: event.id,
    orderId: event.orderId,
    deviceId: event.deviceId,
    reason: event.reason,
    voidedAt: event.voidedAt,
    receivedAt,
    payloadHash: event.payloadHash,
  }
}

export function toExpenseRow(event: ExpenseCreatedEvent, receivedAt: number): ExpenseRow {
  return {
    id: event.id,
    deviceId: event.deviceId,
    category: event.category,
    amountCents: event.amountCents,
    description: event.description,
    supplier: event.supplier,
    spentAt: event.spentAt,
    businessDate: event.businessDate,
    payloadHash: event.payloadHash,
    createdAt: receivedAt,
    updatedAt: receivedAt,
  }
}
