import {
  ALLOWED_PAYMENTS_BY_CHANNEL,
  type Channel,
  PAYMENT_METHOD,
  type PaymentMethod,
} from "@workspace/contracts"
import type { CheckoutFormValues } from "../types/checkout-form"
import type { CheckoutPayment } from "../types/checkout-sale"
import { CASH_STATE, cashChange, parseReceivedCents } from "./cash-change"

// The channel decides the methods: Mostrador takes cash or the owner's terminal, DiDi Food has
// already charged.
export function paymentOptionsFor(channel: Channel): readonly PaymentMethod[] {
  return ALLOWED_PAYMENTS_BY_CHANNEL[channel]
}

// Cash first at the counter; DiDi Food's only method on DiDi.
export function defaultPaymentFor(channel: Channel): PaymentMethod {
  const [first] = ALLOWED_PAYMENTS_BY_CHANNEL[channel]
  return first
}

export function initialCheckoutValues(channel: Channel): CheckoutFormValues {
  return {
    paymentMethod: defaultPaymentFor(channel),
    received: "",
    externalRef: "",
    customerName: "",
    note: "",
  }
}

// Null while the sale cannot be confirmed: cash that does not cover the total.
export function toCheckoutPayment(
  values: Pick<CheckoutFormValues, "paymentMethod" | "received">,
  totalCents: number,
): CheckoutPayment | null {
  const { paymentMethod } = values
  if (paymentMethod !== PAYMENT_METHOD.cash) {
    return { method: paymentMethod }
  }
  const receivedCents = parseReceivedCents(values.received)
  if (receivedCents === null || cashChange(receivedCents, totalCents).state === CASH_STATE.short) {
    return null
  }
  return { method: paymentMethod, receivedCents }
}
