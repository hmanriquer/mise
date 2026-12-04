import type { SyncEvent, SyncEventResult } from "@workspace/contracts"
import { buildAuditLogRow, type Clock, type IdGenerator } from "../../shared"
import { rejected } from "../helpers/decisions"
import { toEventResult } from "../helpers/to-event-result"
import { toStateKeys } from "../helpers/to-state-keys"
import type { SyncReadRepository } from "../repositories/sync-read-repository"
import type { SyncWriteRepository } from "../repositories/sync-write-repository"
import type { IdentifiedEvent } from "../schemas/sync-envelope-schema"
import type { SyncState } from "../types/sync-state"
import { type CheckedEvent, checkEvent } from "./check-event"
import { createSyncBatch } from "./sync-batch"

export const SYNC_OUTCOME = { synced: "synced", deviceRevoked: "device_revoked" } as const

export type SyncOutcome =
  | { outcome: typeof SYNC_OUTCOME.synced; results: SyncEventResult[] }
  | { outcome: typeof SYNC_OUTCOME.deviceRevoked }

type SyncServiceDependencies = {
  reader: SyncReadRepository
  writer: SyncWriteRepository
  clock: Clock
  idGenerator: IdGenerator
}

function validEvents(checked: readonly CheckedEvent[]): SyncEvent[] {
  return checked.flatMap((entry) => ("event" in entry ? [entry.event] : []))
}

// A revoked device keeps its outbox: the whole request is refused, nothing is decided.
function hasRevokedDevice(events: readonly SyncEvent[], state: SyncState): boolean {
  return events.some((event) => state.devices.get(event.deviceId)?.revoked === true)
}

export function createSyncService({ reader, writer, clock, idGenerator }: SyncServiceDependencies) {
  return {
    async sync(rawEvents: readonly IdentifiedEvent[]): Promise<SyncOutcome> {
      const checked = await Promise.all(rawEvents.map(checkEvent))
      const events = validEvents(checked)
      const state = await reader.loadState(toStateKeys(events))
      if (hasRevokedDevice(events, state)) {
        return { outcome: SYNC_OUTCOME.deviceRevoked }
      }
      const nowMs = clock.now()
      const batch = createSyncBatch(state, {
        nowMs,
        toAuditRow: (entry) =>
          buildAuditLogRow(entry, { id: idGenerator.next(), occurredAt: nowMs }),
      })
      const results = checked.map((entry) =>
        toEventResult(
          entry.id,
          "event" in entry ? batch.process(entry.event) : rejected(entry.rejection),
        ),
      )
      await writer.write(batch.plan)
      return { outcome: SYNC_OUTCOME.synced, results }
    },
  }
}

export type SyncService = ReturnType<typeof createSyncService>
