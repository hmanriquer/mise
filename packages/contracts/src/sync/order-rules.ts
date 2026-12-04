import { CHANNEL } from "../enums/channel"
import { isPaymentAllowedForChannel, PAYMENT_METHOD } from "../enums/payment-method"
import { toBusinessDate } from "../time/business-date"
import { changeCents, estimatedCostCents, lineTotalCents, orderTotalCents } from "./order-math"
import { SYNC_REJECTION_REASON, type SyncRejectionReason } from "./sync-enums"
import type { ExpenseCreatedEvent, OrderCreatedEvent } from "./sync-event-schemas"

type CashFields = Pick<
  OrderCreatedEvent,
  "paymentMethod" | "totalCents" | "cashReceivedCents" | "changeCents"
>

function hasConsistentTotals(order: OrderCreatedEvent): boolean {
  return (
    order.items.every((item) => item.lineTotalCents === lineTotalCents(item)) &&
    order.totalCents === orderTotalCents(order.items) &&
    order.estimatedCostCents === estimatedCostCents(order.items)
  )
}

// Cash sales record what was received and the change; every other payment records neither.
function hasConsistentCash(order: CashFields): boolean {
  if (order.paymentMethod !== PAYMENT_METHOD.cash) {
    return order.cashReceivedCents === null && order.changeCents === null
  }
  return (
    order.cashReceivedCents !== null &&
    order.cashReceivedCents >= order.totalCents &&
    order.changeCents === changeCents(order.cashReceivedCents, order.totalCents)
  )
}

// The rules a sale must meet on its own, before the server looks at stored data.
export function findOrderViolation(order: OrderCreatedEvent): SyncRejectionReason | null {
  if (!isPaymentAllowedForChannel(order.channel, order.paymentMethod)) {
    return SYNC_REJECTION_REASON.invalidPaymentForChannel
  }
  if (order.externalRef !== null && order.channel !== CHANNEL.didiFood) {
    return SYNC_REJECTION_REASON.invalidExternalRef
  }
  if (!hasConsistentTotals(order)) {
    return SYNC_REJECTION_REASON.invalidTotals
  }
  if (!hasConsistentCash(order)) {
    return SYNC_REJECTION_REASON.invalidCash
  }
  if (order.businessDate !== toBusinessDate(order.soldAt)) {
    return SYNC_REJECTION_REASON.invalidBusinessDate
  }
  return null
}

export function findExpenseViolation(expense: ExpenseCreatedEvent): SyncRejectionReason | null {
  if (expense.businessDate !== toBusinessDate(expense.spentAt)) {
    return SYNC_REJECTION_REASON.invalidBusinessDate
  }
  return null
}
