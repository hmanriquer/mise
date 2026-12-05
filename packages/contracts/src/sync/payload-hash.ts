import { z } from "zod"

const HASH_ALGORITHM = "SHA-256"
const HEX_RADIX = 16
const HEX_BYTE_LENGTH = 2
const PAYLOAD_HASH_FIELD = "payloadHash"
const PAYLOAD_HASH_PATTERN = /^[0-9a-f]{64}$/

export const payloadHashSchema = z.string().regex(PAYLOAD_HASH_PATTERN)

// One canonical form for client and server: keys sorted by code unit at every level, arrays
// in their own order, no whitespace. Built by hand because objects reorder integer-like keys.
export function toCanonicalJson(value: unknown): string {
  if (Array.isArray(value)) {
    return `[${value.map((item) => toCanonicalJson(item ?? null)).join(",")}]`
  }
  if (value !== null && typeof value === "object") {
    const record = value as Record<string, unknown>
    const members = Object.keys(record)
      .filter((key) => record[key] !== undefined)
      .sort()
      .map((key) => `${JSON.stringify(key)}:${toCanonicalJson(record[key])}`)
    return `{${members.join(",")}}`
  }
  return JSON.stringify(value)
}

function toHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer), (byte) =>
    byte.toString(HEX_RADIX).padStart(HEX_BYTE_LENGTH, "0"),
  ).join("")
}

// SHA-256 hex of the canonical JSON of the event without its own payloadHash.
// Web Crypto only, so browsers, Workers and Node all compute the same digest.
export async function computePayloadHash(event: Record<string, unknown>): Promise<string> {
  const { [PAYLOAD_HASH_FIELD]: _ignored, ...payload } = event
  const bytes = new TextEncoder().encode(toCanonicalJson(payload))
  return toHex(await crypto.subtle.digest(HASH_ALGORITHM, bytes))
}
