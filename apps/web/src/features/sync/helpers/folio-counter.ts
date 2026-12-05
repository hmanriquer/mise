import type { BusinessDate } from "@workspace/contracts"
import { FIRST_FOLIO_SEQ } from "../constants/sync-settings"
import type { FolioCounter } from "../types/device-state"

// Folios restart at 1 on every business date.
export function nextFolioCounter(
  counter: FolioCounter | null,
  businessDate: BusinessDate,
): FolioCounter {
  if (counter === null || counter.businessDate !== businessDate) {
    return { businessDate, lastSeq: FIRST_FOLIO_SEQ }
  }
  return { businessDate, lastSeq: counter.lastSeq + 1 }
}

export function isSameFolioCounter(
  first: FolioCounter | null,
  second: FolioCounter | null,
): boolean {
  return first?.businessDate === second?.businessDate && first?.lastSeq === second?.lastSeq
}

// On an online start the next folio is max(local, server) + 1, so a device whose storage was
// reset never reuses a folio the server already has. A counter already on a later date (this
// clock passed midnight before the server's) is kept: its folios belong to that date.
export function reconcileFolioCounter(
  counter: FolioCounter | null,
  businessDate: BusinessDate,
  serverLastSeq: number,
): FolioCounter {
  if (counter === null || counter.businessDate < businessDate) {
    return { businessDate, lastSeq: serverLastSeq }
  }
  if (counter.businessDate > businessDate) {
    return counter
  }
  return { businessDate, lastSeq: Math.max(counter.lastSeq, serverLastSeq) }
}
