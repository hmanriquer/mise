import { useStore } from "@tanstack/react-form"
import { CHANNEL } from "@workspace/contracts"
import { DialogDescription, DialogHeader, DialogTitle } from "@workspace/ui/components/dialog"
import type { PricedCart } from "@/features/selling"
import { CHECKOUT_COPY } from "../../constants/copy"
import { toCheckoutPayment } from "../../helpers/checkout-payment"
import { CHECKOUT_PHASE, type CheckoutFlow } from "../../types/checkout-flow"
import type { CheckoutSale } from "../../types/checkout-sale"
import { CheckoutFailureAlert, ManualRecordAlert } from "./checkout-alerts"
import { CheckoutFooter } from "./checkout-footer"
import { CheckoutPaymentColumn } from "./checkout-payment-column"
import { CheckoutProducts } from "./checkout-products"
import { useCheckoutForm } from "./use-checkout-form"

interface CheckoutFormProps {
  cart: PricedCart
  flow: CheckoutFlow
  onConfirm: (sale: CheckoutSale) => void
}

export function CheckoutForm({ cart, flow, onConfirm }: CheckoutFormProps) {
  const form = useCheckoutForm(cart, onConfirm)
  const payment = useStore(form.store, (state) => toCheckoutPayment(state.values, cart.totalCents))
  const copy = CHECKOUT_COPY.channels[cart.channel]

  return (
    <form
      className="grid gap-6"
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        void form.handleSubmit()
      }}
    >
      <DialogHeader>
        <DialogTitle>{copy.title}</DialogTitle>
        <DialogDescription>{copy.description}</DialogDescription>
      </DialogHeader>
      {cart.channel === CHANNEL.didiFood ? <ManualRecordAlert /> : null}
      <div className="grid gap-6 md:grid-cols-2">
        <CheckoutProducts lines={cart.lines} totalCents={cart.totalCents} />
        <CheckoutPaymentColumn form={form} channel={cart.channel} totalCents={cart.totalCents} />
      </div>
      {flow.phase === CHECKOUT_PHASE.failed ? (
        <CheckoutFailureAlert failure={flow.failure} />
      ) : null}
      <CheckoutFooter
        confirmLabel={copy.confirm}
        canConfirm={cart.lines.length > 0 && payment !== null}
        submitting={flow.phase === CHECKOUT_PHASE.submitting}
      />
    </form>
  )
}
