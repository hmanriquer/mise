import {
  createUuidV7,
  ORDER_MAX_LINES,
  SYNC_BATCH_SIZE,
  SYNC_EVENT_TYPE,
  SYNC_REJECTION_REASON,
  SYNC_RESULT,
} from "@workspace/contracts"
import { describe, expect, it } from "vitest"
import {
  SYNC_BACKOFF_BASE_MS,
  SYNC_BACKOFF_MAX_MS,
  SYNC_MAX_LINES_PER_REQUEST,
} from "../constants/sync-settings"
import { backoffDelayMs } from "../helpers/backoff"
import { nextFolioCounter, reconcileFolioCounter } from "../helpers/folio-counter"
import { selectSyncBatch } from "../helpers/select-sync-batch"
import { settleSyncResults } from "../helpers/settle-sync-results"
import type { OutboxEntry } from "../types/outbox-entry"
import { buildItem, FRIDAY, SATURDAY } from "./support/sync-fixtures"

const ALWAYS_LOW = () => 0
const ALWAYS_HIGH = () => 1

// Batching only reads an entry's id and its order's lines, so the rest of the event is left out.
function entryWithLines(index: number, lines: number): OutboxEntry {
  const items = Array.from({ length: lines }, () => buildItem())
  const event = { type: SYNC_EVENT_TYPE.orderCreated, items } as OutboxEntry["event"]
  return { id: createUuidV7(index), event, folio: null, attention: null }
}

describe("folio counter", () => {
  it("starts at 1, counts up, and starts over on a new business date", () => {
    const first = nextFolioCounter(null, FRIDAY)
    const second = nextFolioCounter(first, FRIDAY)

    expect(first).toEqual({ businessDate: FRIDAY, lastSeq: 1 })
    expect(second).toEqual({ businessDate: FRIDAY, lastSeq: 2 })
    expect(nextFolioCounter(second, SATURDAY)).toEqual({ businessDate: SATURDAY, lastSeq: 1 })
  })

  it("reconciles to max(local, server) so the next folio follows both", () => {
    const local = { businessDate: FRIDAY, lastSeq: 5 }

    expect(reconcileFolioCounter(local, FRIDAY, 41)).toEqual({ businessDate: FRIDAY, lastSeq: 41 })
    expect(reconcileFolioCounter(local, FRIDAY, 2)).toEqual(local)
    expect(nextFolioCounter(reconcileFolioCounter(null, FRIDAY, 41), FRIDAY).lastSeq).toBe(42)
  })

  it("takes the server's count over an older date and keeps a counter already on a later one", () => {
    expect(reconcileFolioCounter({ businessDate: FRIDAY, lastSeq: 9 }, SATURDAY, 0)).toEqual({
      businessDate: SATURDAY,
      lastSeq: 0,
    })
    const ahead = { businessDate: SATURDAY, lastSeq: 3 }
    expect(reconcileFolioCounter(ahead, FRIDAY, 40)).toEqual(ahead)
  })
})

describe("backoffDelayMs", () => {
  it("doubles per failure with half of each wait random", () => {
    expect(backoffDelayMs(1, ALWAYS_LOW)).toBe(SYNC_BACKOFF_BASE_MS / 2)
    expect(backoffDelayMs(1, ALWAYS_HIGH)).toBe(SYNC_BACKOFF_BASE_MS)
    expect(backoffDelayMs(3, ALWAYS_HIGH)).toBe(SYNC_BACKOFF_BASE_MS * 4)
  })

  it("never waits longer than SYNC_BACKOFF_MAX_MS", () => {
    expect(backoffDelayMs(50, ALWAYS_HIGH)).toBe(SYNC_BACKOFF_MAX_MS)
    expect(backoffDelayMs(50, ALWAYS_LOW)).toBe(SYNC_BACKOFF_MAX_MS / 2)
  })
})

describe("selectSyncBatch", () => {
  it("takes at most SYNC_BATCH_SIZE entries, oldest first", () => {
    const entries = Array.from({ length: SYNC_BATCH_SIZE + 5 }, (_, index) =>
      entryWithLines(index, 1),
    )

    expect(selectSyncBatch(entries)).toEqual(entries.slice(0, SYNC_BATCH_SIZE))
  })

  it("stops before the order lines would pass the per-request cap", () => {
    const perOrder = ORDER_MAX_LINES
    const fitting = Math.floor(SYNC_MAX_LINES_PER_REQUEST / perOrder)
    const entries = Array.from({ length: fitting + 2 }, (_, index) =>
      entryWithLines(index, perOrder),
    )

    expect(selectSyncBatch(entries)).toHaveLength(fitting)
  })

  it("skips entries waiting for the owner's attention", () => {
    const waiting = entryWithLines(2, 1)
    const attention = { result: SYNC_RESULT.conflict, reason: null }

    expect(selectSyncBatch([{ ...entryWithLines(1, 1), attention }, waiting])).toEqual([waiting])
  })
})

describe("settleSyncResults", () => {
  it("removes only accepted and duplicate entries and marks conflicts and rejections", () => {
    const [accepted, duplicate, conflict, rejected, unanswered] = [1, 2, 3, 4, 5].map((index) =>
      entryWithLines(index, 1),
    ) as [OutboxEntry, OutboxEntry, OutboxEntry, OutboxEntry, OutboxEntry]
    const batch = [accepted, duplicate, conflict, rejected, unanswered]

    const settlement = settleSyncResults(batch, [
      { id: accepted.id, result: SYNC_RESULT.accepted },
      { id: duplicate.id, result: SYNC_RESULT.duplicate },
      { id: conflict.id, result: SYNC_RESULT.conflict },
      {
        id: rejected.id,
        result: SYNC_RESULT.rejected,
        reason: SYNC_REJECTION_REASON.folioTaken,
      },
      { id: "not-in-this-batch", result: SYNC_RESULT.accepted },
    ])

    expect(settlement).toEqual({
      removedIds: [accepted.id, duplicate.id],
      attention: [
        { id: conflict.id, attention: { result: SYNC_RESULT.conflict, reason: null } },
        {
          id: rejected.id,
          attention: { result: SYNC_RESULT.rejected, reason: SYNC_REJECTION_REASON.folioTaken },
        },
      ],
    })
  })
})
