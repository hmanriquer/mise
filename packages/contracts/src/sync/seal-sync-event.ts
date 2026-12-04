import type { z } from "zod"
import { computePayloadHash } from "./payload-hash"

const HASH_HEX_LENGTH = 64
// Passes the hash format check while the event is parsed; replaced by the real hash.
const UNSEALED_HASH = "0".repeat(HASH_HEX_LENGTH)

export type UnsealedEvent<T> = Omit<T, "payloadHash">

// The one way a client builds an event: parse with the same schema the server uses, so the
// hash covers exactly the fields the server will parse and hash (unknown keys are dropped,
// a missing nullable field fails here instead of as `hash_mismatch` later).
export async function sealSyncEvent<T extends { payloadHash: string }>(
  schema: z.ZodType<T>,
  unsealed: UnsealedEvent<T>,
): Promise<T> {
  const parsed = schema.parse({ ...unsealed, payloadHash: UNSEALED_HASH })
  return { ...parsed, payloadHash: await computePayloadHash(parsed) }
}
