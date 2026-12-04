import { useForm } from "@tanstack/react-form"
import type { PricedCart } from "@/features/selling"
import { initialCheckoutValues, toCheckoutPayment } from "../../helpers/checkout-payment"
import { checkoutFormSchema } from "../../types/checkout-form"
import type { CheckoutSale } from "../../types/checkout-sale"

// The checkout form: zod-validated, and confirmed only once the payment can be recorded.
export function useCheckoutForm(cart: PricedCart, onConfirm: (sale: CheckoutSale) => void) {
  return useForm({
    defaultValues: initialCheckoutValues(cart.channel),
    validators: { onSubmit: checkoutFormSchema },
    onSubmit: ({ value }) => {
      const payment = toCheckoutPayment(value, cart.totalCents)
      if (payment !== null) {
        onConfirm({ cart, payment, details: value })
      }
    },
  })
}

export type CheckoutFormApi = ReturnType<typeof useCheckoutForm>
