import { SYNC_EVENT_TYPE, type SyncEventType } from "@workspace/contracts"

// The table each event type lands in, named in audit entries.
export const ENTITY_TYPE_BY_EVENT: Record<SyncEventType, string> = {
  [SYNC_EVENT_TYPE.orderCreated]: "order",
  [SYNC_EVENT_TYPE.orderVoided]: "order_void",
  [SYNC_EVENT_TYPE.expenseCreated]: "expense",
}

export const ORDER_ENTITY_TYPE = ENTITY_TYPE_BY_EVENT[SYNC_EVENT_TYPE.orderCreated]
