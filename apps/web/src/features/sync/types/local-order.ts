import {
  businessDateSchema,
  orderCreatedEventSchema,
  orderVoidedEventSchema,
  uuidV7Schema,
} from "@workspace/contracts"
import { z } from "zod"
import { attentionSchema } from "./outbox-entry"

export const LOCAL_ORDER_SYNC_STATE = {
  pending: "pending",
  synced: "synced",
  attention: "attention",
} as const

export const localOrderSyncSchema = z.discriminatedUnion("state", [
  z.object({ state: z.literal(LOCAL_ORDER_SYNC_STATE.pending) }),
  z.object({ state: z.literal(LOCAL_ORDER_SYNC_STATE.synced) }),
  z.object({ state: z.literal(LOCAL_ORDER_SYNC_STATE.attention), attention: attentionSchema }),
])

export type LocalOrderSync = z.infer<typeof localOrderSyncSchema>

// A sale made on this device, kept after it syncs so Inicio and reprints work offline.
export const localOrderSchema = z.object({
  id: uuidV7Schema,
  businessDate: businessDateSchema,
  folio: z.string().min(1),
  order: orderCreatedEventSchema,
  sync: localOrderSyncSchema,
  voidedAt: z.number().int().nonnegative().nullable(),
  // Set with voidedAt; rows saved before Pedidos (#13) have none.
  voidReason: orderVoidedEventSchema.shape.reason.nullable().default(null),
})

export type LocalOrder = z.infer<typeof localOrderSchema>
