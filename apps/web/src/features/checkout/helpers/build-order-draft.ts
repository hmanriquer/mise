import {
  CHANNEL,
  changeCents,
  estimatedCostCents,
  orderTotalCents,
  PAYMENT_METHOD,
} from "@workspace/contracts"
import { toOrderItems } from "@/features/selling"
import type { OrderDraft } from "@/features/sync"
import type { CheckoutPayment, CheckoutSale } from "../types/checkout-sale"

type CashFields = Pick<OrderDraft, "cashReceivedCents" | "changeCents">

// The order schema takes optional text only when it says something.
function blankToNull(text: string): string | null {
  const trimmed = text.trim()
  return trimmed === "" ? null : trimmed
}

function cashFields(payment: CheckoutPayment, totalCents: number): CashFields {
  if (payment.method !== PAYMENT_METHOD.cash) {
    return { cashReceivedCents: null, changeCents: null }
  }
  return {
    cashReceivedCents: payment.receivedCents,
    changeCents: changeCents(payment.receivedCents, totalCents),
  }
}

// The OrderCreated payload as the server checks it: snapshots of names, prices and costs, totals
// from the same contracts math, and the cost only where it is known. The outbox adds the id,
// device, folio and business date.
export function buildOrderDraft(
  { cart, payment, details }: CheckoutSale,
  soldAt: number,
): OrderDraft {
  const items = toOrderItems(cart)
  const totalCents = orderTotalCents(items)
  return {
    channel: cart.channel,
    paymentMethod: payment.method,
    items,
    totalCents,
    estimatedCostCents: estimatedCostCents(items),
    ...cashFields(payment, totalCents),
    externalRef: cart.channel === CHANNEL.didiFood ? blankToNull(details.externalRef) : null,
    customerName: blankToNull(details.customerName),
    note: blankToNull(details.note),
    soldAt,
  }
}
