import {
  computePayloadHash,
  SYNC_REJECTION_REASON,
  type SyncEvent,
  type SyncRejectionReason,
  syncEventSchema,
} from "@workspace/contracts"
import type { IdentifiedEvent } from "../schemas/sync-envelope-schema"

export type CheckedEvent =
  | { id: string; event: SyncEvent }
  | { id: string; rejection: SyncRejectionReason }

// Shape first, then the hash: the server recomputes it from exactly what it parsed, so a
// payload changed after hashing (or a field the schema does not know) never gets in.
export async function checkEvent(raw: IdentifiedEvent): Promise<CheckedEvent> {
  const parsed = syncEventSchema.safeParse(raw)
  if (!parsed.success) {
    return { id: raw.id, rejection: SYNC_REJECTION_REASON.invalidEvent }
  }
  if ((await computePayloadHash(parsed.data)) !== parsed.data.payloadHash) {
    return { id: raw.id, rejection: SYNC_REJECTION_REASON.hashMismatch }
  }
  return { id: raw.id, event: parsed.data }
}
