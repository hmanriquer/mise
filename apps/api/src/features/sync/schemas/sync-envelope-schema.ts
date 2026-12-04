import { SHORT_TEXT_MAX_LENGTH } from "@workspace/contracts"
import { z } from "zod"

// Only the envelope is checked up front. Each event is parsed on its own, so one bad event
// is rejected by id instead of failing the whole batch.
const identifiedEventSchema = z.looseObject({
  id: z.string().min(1).max(SHORT_TEXT_MAX_LENGTH),
})

export type IdentifiedEvent = z.infer<typeof identifiedEventSchema>

export const syncEnvelopeSchema = z.object({ events: z.array(identifiedEventSchema) })
