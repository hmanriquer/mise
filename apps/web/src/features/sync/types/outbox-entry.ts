import {
  SYNC_RESULT,
  syncEventSchema,
  syncRejectionReasonSchema,
  uuidV7Schema,
} from "@workspace/contracts"
import { z } from "zod"

// Why the server did not take an event; the entry stays on the device until the owner acts.
export const attentionSchema = z.object({
  result: z.enum([SYNC_RESULT.conflict, SYNC_RESULT.rejected]),
  reason: syncRejectionReasonSchema.nullable(),
})

export type Attention = z.infer<typeof attentionSchema>

export const outboxEntrySchema = z.object({
  // The event's own UUIDv7, so entries sort in the order they were written.
  id: uuidV7Schema,
  event: syncEventSchema,
  // The folio of an order ("A-045"), for the attention list; null for voids and expenses.
  folio: z.string().nullable(),
  // Null while the entry still waits to be sent.
  attention: attentionSchema.nullable(),
})

export type OutboxEntry = z.infer<typeof outboxEntrySchema>
