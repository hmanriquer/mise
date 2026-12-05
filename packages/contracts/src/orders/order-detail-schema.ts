import { z } from "zod"
import { deviceCodeSchema } from "../devices/device-schemas"
import {
  orderCreatedEventSchema,
  orderItemSnapshotSchema,
  orderVoidedEventSchema,
} from "../sync/sync-event-schemas"
import { orderSummarySchema } from "./order-list-schemas"

const orderFields = orderCreatedEventSchema.shape

// A line as sold: names, prices and cost are snapshots from sale time.
export const orderLineSchema = orderItemSnapshotSchema.extend({
  lineNumber: z.number().int().positive(),
})

export type OrderLine = z.infer<typeof orderLineSchema>

export const orderDetailSchema = orderSummarySchema.extend({
  deviceId: z.string().min(1),
  deviceCode: deviceCodeSchema,
  items: z.array(orderLineSchema),
  estimatedCostCents: orderFields.estimatedCostCents,
  // Cash sales only.
  cashReceivedCents: orderFields.cashReceivedCents,
  changeCents: orderFields.changeCents,
  // "Folio DiDi", DiDi Food only.
  externalRef: orderFields.externalRef,
  customerName: orderFields.customerName,
  note: orderFields.note,
  receivedAt: orderFields.soldAt,
  // Set together with voidedAt.
  voidReason: orderVoidedEventSchema.shape.reason.nullable(),
})

export type OrderDetail = z.infer<typeof orderDetailSchema>
