import { z } from "zod"

// RFC 9562 UUIDv7: 48-bit epoch ms, then version 7 and 74 random bits with the RFC variant.
const UUID_BYTE_LENGTH = 16
const TIMESTAMP_BYTE_LENGTH = 6
const RANDOM_BYTE_LENGTH = 10
const BITS_PER_BYTE = 8
const BYTE_VALUES = 256
const MAX_TIMESTAMP_MS = 2 ** 48 - 1
const VERSION_BYTE_INDEX = 6
const VARIANT_BYTE_INDEX = 8
const VERSION_7_BITS = 0x70
const LOW_NIBBLE_MASK = 0x0f
const RFC_VARIANT_BITS = 0x80
const VARIANT_PAYLOAD_MASK = 0x3f
const HEX_RADIX = 16
const HEX_BYTE_LENGTH = 2
// Hex digit counts of the five dash-separated groups.
const GROUP_HEX_LENGTHS = [8, 4, 4, 4, 12]

export const uuidV7Schema = z.uuidv7()

export function isUuidV7(value: string): boolean {
  return uuidV7Schema.safeParse(value).success
}

function newRandomBytes(): Uint8Array {
  return crypto.getRandomValues(new Uint8Array(RANDOM_BYTE_LENGTH))
}

function timestampBytes(epochMs: number): number[] {
  return Array.from({ length: TIMESTAMP_BYTE_LENGTH }, (_, index) => {
    const shift = BITS_PER_BYTE * (TIMESTAMP_BYTE_LENGTH - 1 - index)
    // Division, not >>: bitwise operators truncate to 32 bits.
    return Math.floor(epochMs / 2 ** shift) % BYTE_VALUES
  })
}

function toUuidText(bytes: Uint8Array): string {
  const hex = Array.from(bytes, (byte) =>
    byte.toString(HEX_RADIX).padStart(HEX_BYTE_LENGTH, "0"),
  ).join("")
  let offset = 0
  return GROUP_HEX_LENGTHS.map((length) => {
    const group = hex.slice(offset, offset + length)
    offset += length
    return group
  }).join("-")
}

// Ids sort by creation time, so the outbox and D1 keep sale order.
export function createUuidV7(epochMs: number, randomBytes: Uint8Array = newRandomBytes()): string {
  if (!Number.isInteger(epochMs) || epochMs < 0 || epochMs > MAX_TIMESTAMP_MS) {
    throw new RangeError(`UUIDv7 needs a 48-bit epoch ms, got ${epochMs}`)
  }
  const bytes = new Uint8Array(UUID_BYTE_LENGTH)
  bytes.set(timestampBytes(epochMs))
  bytes.set(randomBytes.subarray(0, RANDOM_BYTE_LENGTH), TIMESTAMP_BYTE_LENGTH)
  const versionByte = bytes[VERSION_BYTE_INDEX] ?? 0
  const variantByte = bytes[VARIANT_BYTE_INDEX] ?? 0
  bytes[VERSION_BYTE_INDEX] = VERSION_7_BITS | (versionByte & LOW_NIBBLE_MASK)
  bytes[VARIANT_BYTE_INDEX] = RFC_VARIANT_BITS | (variantByte & VARIANT_PAYLOAD_MASK)
  return toUuidText(bytes)
}
