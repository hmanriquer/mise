import type { DateRange } from "@workspace/contracts"
import type { ExportCursor } from "../types/export-rows"

// Sorts before every id, so the first page starts with the range's first date.
const BEFORE_ANY_ID = ""

export function firstCursor(range: DateRange): ExportCursor {
  return { businessDate: range.from, id: BEFORE_ANY_ID }
}

type Keyed = { businessDate: string; id: string }

// A full page may have more after it; a short one is the last.
export function nextCursor(keys: readonly Keyed[], pageSize: number): ExportCursor | null {
  const last = keys.at(-1)
  if (keys.length < pageSize || !last) {
    return null
  }
  return { businessDate: last.businessDate, id: last.id }
}

// A page of orders comes back as their lines; the keyset moves by order, not by line.
export function distinctOrderKeys(lines: readonly { orderId: string; businessDate: string }[]) {
  const keys: Keyed[] = []
  for (const line of lines) {
    if (keys.at(-1)?.id !== line.orderId) {
      keys.push({ businessDate: line.businessDate, id: line.orderId })
    }
  }
  return keys
}
