import { CATALOG_VERSION_HASH_ALGORITHM } from "../constants/catalog-cache"
import type { CatalogStamp } from "../types/catalog-rows"

const HEX_RADIX = 16
const HEX_BYTE_WIDTH = 2
const HEX_PAD = "0"
const encoder = new TextEncoder()

function toHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer), (byte) =>
    byte.toString(HEX_RADIX).padStart(HEX_BYTE_WIDTH, HEX_PAD),
  ).join("")
}

// The one place the catalog version is derived: an opaque hash of the stamp.
export async function toCatalogVersion(stamp: CatalogStamp): Promise<string> {
  const canonical = JSON.stringify([stamp.lastUpdatedAt, stamp.lastArchivedAt, stamp.visibleRows])
  const digest = await crypto.subtle.digest(
    CATALOG_VERSION_HASH_ALGORITHM,
    encoder.encode(canonical),
  )
  return toHex(digest)
}
