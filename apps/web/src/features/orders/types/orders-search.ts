import {
  businessDateSchema,
  channelSchema,
  FIRST_PAGE,
  isCalendarDate,
  orderStatusSchema,
  paymentMethodSchema,
} from "@workspace/contracts"
import { z } from "zod"

// `/pedidos?date=2026-11-18&channel=counter&pedido=<id>`. A bad value falls back to the default
// instead of breaking a shared link; `pedido` is the order whose detail sheet is open.
export const ordersSearchSchema = z.object({
  date: businessDateSchema.refine(isCalendarDate).optional().catch(undefined),
  channel: channelSchema.optional().catch(undefined),
  paymentMethod: paymentMethodSchema.optional().catch(undefined),
  status: orderStatusSchema.optional().catch(undefined),
  page: z.coerce.number().int().min(FIRST_PAGE).optional().catch(undefined),
  pedido: z.string().min(1).optional().catch(undefined),
})

export type OrdersSearch = z.infer<typeof ordersSearchSchema>
