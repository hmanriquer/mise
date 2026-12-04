import type { ExpenseCreatedEvent, OrderCreatedEvent, OrderVoidedEvent } from "@workspace/contracts"

// What the outbox fills in itself: the event's identity, this device, the hash and, for
// orders, the folio and business date (from soldAt), so callers never get them wrong.
type OutboxOwnedFields = "type" | "id" | "deviceId" | "payloadHash"

export type OrderDraft = Omit<OrderCreatedEvent, OutboxOwnedFields | "folioSeq" | "businessDate">

export type VoidDraft = Omit<OrderVoidedEvent, OutboxOwnedFields>

export type ExpenseDraft = Omit<ExpenseCreatedEvent, OutboxOwnedFields | "businessDate">

export interface EnqueuedOrder {
  event: OrderCreatedEvent
  // "A-042", for the tickets.
  folio: string
}

export interface IdGenerator {
  next(epochMs: number): string
}
