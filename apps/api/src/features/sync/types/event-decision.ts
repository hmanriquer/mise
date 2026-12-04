import type { OrderFlag, SYNC_RESULT, SyncRejectionReason } from "@workspace/contracts"

export type EventDecision =
  | { result: typeof SYNC_RESULT.accepted; flags: OrderFlag[] }
  | { result: typeof SYNC_RESULT.duplicate }
  | { result: typeof SYNC_RESULT.conflict }
  | { result: typeof SYNC_RESULT.rejected; reason: SyncRejectionReason }
