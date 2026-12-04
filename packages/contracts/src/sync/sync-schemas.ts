import { z } from "zod"
import { orderFlagSchema } from "../enums/order-flag"
import { SYNC_BATCH_SIZE } from "./sync-constants"
import { syncRejectionReasonSchema, syncResultSchema } from "./sync-enums"
import { syncEventSchema } from "./sync-event-schemas"

export const SYNC_PATH = "/sync"

export const syncRequestSchema = z.object({
  events: z.array(syncEventSchema).min(1).max(SYNC_BATCH_SIZE),
})

export type SyncRequest = z.infer<typeof syncRequestSchema>

export const syncEventResultSchema = z.object({
  id: z.string(),
  result: syncResultSchema,
  // Only on `rejected`.
  reason: syncRejectionReasonSchema.optional(),
  // Only on an `accepted` order the server flagged, e.g. ["price_drift"].
  flags: z.array(orderFlagSchema).optional(),
})

export type SyncEventResult = z.infer<typeof syncEventResultSchema>

export const syncResponseSchema = z.object({ results: z.array(syncEventResultSchema) })

export type SyncResponse = z.infer<typeof syncResponseSchema>

export const SYNC_ERROR = { batchTooLarge: "batch_too_large" } as const
