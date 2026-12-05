import type { BusinessDate } from "@workspace/contracts"
import type { DeviceRecord, FolioCounter } from "./device-state"
import type { LocalOrder } from "./local-order"
import type { Attention, OutboxEntry } from "./outbox-entry"

// One typed value under a fixed key: the catalog snapshot, the printer config (#12)…
export interface RecordStore<T> {
  read(): Promise<T | null>
  save(value: T): Promise<void>
}

// A sale, its local record and its folio, written together or not at all.
export interface OrderCommit {
  entry: OutboxEntry
  order: LocalOrder
  // The counter the folio was taken from; another tab that moved it first makes the commit fail.
  expectedCounter: FolioCounter | null
  nextCounter: FolioCounter
}

export interface AttentionMark {
  id: string
  attention: Attention
}

// What one POST /sync decided for the entries it carried.
export interface SyncSettlement {
  // `accepted` or `duplicate`: the server has them, so they leave the outbox.
  removedIds: string[]
  // `conflict` or `rejected`: they stay, marked for the owner.
  attention: AttentionMark[]
}

// Every write is one transaction with its local record.
export interface OutboxStore {
  // False when the folio counter moved since it was read; nothing is written then.
  addOrder(commit: OrderCommit): Promise<boolean>
  // Also marks the local order as voided.
  addVoid(entry: OutboxEntry): Promise<void>
  addExpense(entry: OutboxEntry): Promise<void>
  // In write order.
  list(): Promise<OutboxEntry[]>
  settle(settlement: SyncSettlement): Promise<void>
}

export interface LocalOrderStore {
  listForBusinessDate(businessDate: BusinessDate): Promise<LocalOrder[]>
}

export interface DeviceStateStore {
  readDevice(): Promise<DeviceRecord | null>
  // A newly registered device starts its folios over.
  saveDevice(device: DeviceRecord): Promise<void>
  // A rename keeps the folio counter. Resolves to the renamed device, or null if none is stored.
  relabelDevice(label: string): Promise<DeviceRecord | null>
  readFolioCounter(): Promise<FolioCounter | null>
  // Raises the counter to at least the server's last folio of that date, atomically.
  raiseFolioCounter(businessDate: BusinessDate, serverLastSeq: number): Promise<void>
}
