import { z } from "zod"
import { channelSchema } from "../enums/channel"
import { expenseCategorySchema } from "../enums/expense-category"
import { paymentMethodSchema } from "../enums/payment-method"
import { uuidV7Schema } from "../ids/uuid-v7"
import { centsSchema } from "../money/money"
import { businessDateSchema } from "../time/business-date"
import { payloadHashSchema } from "./payload-hash"
import {
  EXPENSE_MAX_CENTS,
  LONG_TEXT_MAX_LENGTH,
  ORDER_MAX_LINES,
  ORDER_MIN_QUANTITY,
  SHORT_TEXT_MAX_LENGTH,
} from "./sync-constants"
import { SYNC_EVENT_TYPE } from "./sync-enums"

// No transforms anywhere: the server hashes exactly what it parsed, so parsing must not
// change a value the client hashed.
const NOT_BLANK = /\S/
const epochMsSchema = z.number().int().nonnegative()
const shortTextSchema = z.string().regex(NOT_BLANK).max(SHORT_TEXT_MAX_LENGTH)
const longTextSchema = z.string().regex(NOT_BLANK).max(LONG_TEXT_MAX_LENGTH)
const deviceIdSchema = z.string().min(1).max(SHORT_TEXT_MAX_LENGTH)

const eventBaseShape = {
  id: uuidV7Schema,
  deviceId: deviceIdSchema,
  payloadHash: payloadHashSchema,
}

export const orderItemSnapshotSchema = z.object({
  variantId: shortTextSchema,
  productName: shortTextSchema,
  variantLabel: shortTextSchema,
  quantity: z.number().int().min(ORDER_MIN_QUANTITY),
  unitPriceCents: centsSchema,
  lineTotalCents: centsSchema,
  // NULL when the variant's cost was unknown at sale time.
  unitCostCents: centsSchema.nullable(),
  note: longTextSchema.nullable(),
})

export type OrderItemSnapshot = z.infer<typeof orderItemSnapshotSchema>

export const orderCreatedEventSchema = z.object({
  ...eventBaseShape,
  type: z.literal(SYNC_EVENT_TYPE.orderCreated),
  folioSeq: z.number().int().positive(),
  businessDate: businessDateSchema,
  channel: channelSchema,
  paymentMethod: paymentMethodSchema,
  items: z.array(orderItemSnapshotSchema).min(1).max(ORDER_MAX_LINES),
  totalCents: centsSchema,
  estimatedCostCents: centsSchema.nullable(),
  cashReceivedCents: centsSchema.nullable(),
  changeCents: centsSchema.nullable(),
  // "Folio DiDi": optional, DiDi Food only.
  externalRef: shortTextSchema.nullable(),
  customerName: shortTextSchema.nullable(),
  note: longTextSchema.nullable(),
  soldAt: epochMsSchema,
})

export type OrderCreatedEvent = z.infer<typeof orderCreatedEventSchema>

export const orderVoidedEventSchema = z.object({
  ...eventBaseShape,
  type: z.literal(SYNC_EVENT_TYPE.orderVoided),
  orderId: uuidV7Schema,
  reason: longTextSchema,
  voidedAt: epochMsSchema,
})

export type OrderVoidedEvent = z.infer<typeof orderVoidedEventSchema>

export const expenseCreatedEventSchema = z.object({
  ...eventBaseShape,
  type: z.literal(SYNC_EVENT_TYPE.expenseCreated),
  category: expenseCategorySchema,
  amountCents: z.number().int().positive().max(EXPENSE_MAX_CENTS),
  description: longTextSchema,
  supplier: shortTextSchema.nullable(),
  spentAt: epochMsSchema,
  businessDate: businessDateSchema,
})

export type ExpenseCreatedEvent = z.infer<typeof expenseCreatedEventSchema>

export const syncEventSchema = z.discriminatedUnion("type", [
  orderCreatedEventSchema,
  orderVoidedEventSchema,
  expenseCreatedEventSchema,
])

export type SyncEvent = z.infer<typeof syncEventSchema>
