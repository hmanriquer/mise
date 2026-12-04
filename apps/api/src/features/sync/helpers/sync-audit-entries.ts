import { AUDIT_ACTION, type OrderVoidedEvent, type SyncEvent } from "@workspace/contracts"
import type { AuditEntry } from "../../shared"
import { ENTITY_TYPE_BY_EVENT, ORDER_ENTITY_TYPE } from "../constants/sync-settings"

// Same id, different payload: the device and the server disagree about what happened.
export function conflictAuditEntry(event: SyncEvent): AuditEntry {
  return {
    action: AUDIT_ACTION.syncConflict,
    entityType: ENTITY_TYPE_BY_EVENT[event.type],
    entityId: event.id,
    details: { eventType: event.type, deviceId: event.deviceId },
  }
}

export function voidAuditEntry(event: OrderVoidedEvent): AuditEntry {
  return {
    action: AUDIT_ACTION.orderVoid,
    entityType: ORDER_ENTITY_TYPE,
    entityId: event.orderId,
    details: { voidId: event.id, deviceId: event.deviceId, reason: event.reason },
  }
}
