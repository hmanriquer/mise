import type { EnumValue } from "@workspace/contracts"

export const SYNC_PHASE = {
  synced: "synced",
  pending: "pending",
  offline: "offline",
} as const

export type SyncPhase = EnumValue<typeof SYNC_PHASE>

// The sync engine (#9) drives these; until then the shell only learns about the network.
export type SyncStatus =
  | { phase: typeof SYNC_PHASE.synced }
  | { phase: typeof SYNC_PHASE.pending; queuedCount: number }
  | { phase: typeof SYNC_PHASE.offline; queuedCount: number }
