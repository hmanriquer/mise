import {
  LONG_TEXT_MAX_LENGTH,
  paymentMethodSchema,
  SHORT_TEXT_MAX_LENGTH,
} from "@workspace/contracts"
import { z } from "zod"

// What the checkout dialog edits, as typed. "Recibido" stays text until it is confirmed.
export const checkoutFormSchema = z.object({
  paymentMethod: paymentMethodSchema,
  received: z.string(),
  externalRef: z.string().max(SHORT_TEXT_MAX_LENGTH),
  customerName: z.string().max(SHORT_TEXT_MAX_LENGTH),
  note: z.string().max(LONG_TEXT_MAX_LENGTH),
})

export type CheckoutFormValues = z.infer<typeof checkoutFormSchema>
