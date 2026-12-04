import type { PAYMENT_METHOD, PaymentMethod } from "@workspace/contracts"
import type { PricedCart } from "@/features/selling"

// Only cash records what was received; the change follows from it.
export type CheckoutPayment =
  | { method: typeof PAYMENT_METHOD.cash; receivedCents: number }
  | { method: Exclude<PaymentMethod, typeof PAYMENT_METHOD.cash> }

// The optional fields as typed; blanks become null in the order.
export interface CheckoutDetails {
  // "Folio DiDi": kept for DiDi Food only.
  externalRef: string
  customerName: string
  note: string
}

export interface CheckoutSale {
  cart: Pick<PricedCart, "channel" | "lines">
  payment: CheckoutPayment
  details: CheckoutDetails
}
