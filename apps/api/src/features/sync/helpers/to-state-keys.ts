import { SYNC_EVENT_TYPE, type SyncEvent } from "@workspace/contracts"
import type { SyncStateKeys } from "../types/sync-state"

function unique<T>(values: T[]): T[] {
  return [...new Set(values)]
}

// The ids and folio parts the batch must look up before deciding anything.
export function toStateKeys(events: readonly SyncEvent[]): SyncStateKeys {
  const keys: SyncStateKeys = {
    deviceIds: [],
    orderIds: [],
    folioBusinessDates: [],
    folioSeqs: [],
    voidIds: [],
    expenseIds: [],
  }
  for (const event of events) {
    keys.deviceIds.push(event.deviceId)
    if (event.type === SYNC_EVENT_TYPE.orderCreated) {
      keys.orderIds.push(event.id)
      keys.folioBusinessDates.push(event.businessDate)
      keys.folioSeqs.push(event.folioSeq)
    } else if (event.type === SYNC_EVENT_TYPE.orderVoided) {
      keys.voidIds.push(event.id)
      keys.orderIds.push(event.orderId)
    } else {
      keys.expenseIds.push(event.id)
    }
  }
  return {
    deviceIds: unique(keys.deviceIds),
    orderIds: unique(keys.orderIds),
    folioBusinessDates: unique(keys.folioBusinessDates),
    folioSeqs: unique(keys.folioSeqs),
    voidIds: unique(keys.voidIds),
    expenseIds: unique(keys.expenseIds),
  }
}
