import { z } from "zod"
import { dateRangeQueryShape, isOrderedRange } from "../api/date-range-query"
import { pageInfoSchema, pageNumberSchema } from "../api/pagination"
import { channelSchema } from "../enums/channel"
import type { EnumValue } from "../enums/enum-values"
import { orderFlagSchema } from "../enums/order-flag"
import { paymentMethodSchema } from "../enums/payment-method"
import { orderCreatedEventSchema, orderVoidedEventSchema } from "../sync/sync-event-schemas"

export const ORDER_STATUS = {
  active: "active",
  voided: "voided",
  all: "all",
} as const

export const orderStatusSchema = z.enum(ORDER_STATUS)

export type OrderStatus = EnumValue<typeof ORDER_STATUS>

export const ORDERS_PAGE_SIZE = 50

// Newest sale first. Voided orders stay in the history with their void time.
export const orderListQuerySchema = z
  .object({
    ...dateRangeQueryShape,
    channel: channelSchema.optional(),
    paymentMethod: paymentMethodSchema.optional(),
    status: orderStatusSchema.default(ORDER_STATUS.all),
    page: pageNumberSchema,
  })
  .refine(isOrderedRange)

export type OrderListQuery = z.infer<typeof orderListQuerySchema>

const orderFields = orderCreatedEventSchema.shape

export const orderSummarySchema = z.object({
  id: z.string().min(1),
  folio: z.string().min(1),
  businessDate: orderFields.businessDate,
  soldAt: orderFields.soldAt,
  channel: orderFields.channel,
  paymentMethod: orderFields.paymentMethod,
  totalCents: orderFields.totalCents,
  flags: z.array(orderFlagSchema),
  voidedAt: orderVoidedEventSchema.shape.voidedAt.nullable(),
})

export type OrderSummary = z.infer<typeof orderSummarySchema>

const countSchema = z.number().int().nonnegative()

// Totals of the whole range under the channel and payment filters, whatever the status filter
// or page: live orders count as sales, voided ones are reported apart and never added in.
export const orderListTotalsSchema = z.object({
  orderCount: countSchema,
  salesCents: orderFields.totalCents,
  voidedCount: countSchema,
  voidedCents: orderFields.totalCents,
})

export type OrderListTotals = z.infer<typeof orderListTotalsSchema>

export const orderListResponseSchema = pageInfoSchema.extend({
  items: z.array(orderSummarySchema),
  totals: orderListTotalsSchema,
})

export type OrderListResponse = z.infer<typeof orderListResponseSchema>
