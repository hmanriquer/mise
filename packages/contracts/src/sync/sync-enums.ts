import { z } from "zod"
import type { EnumValue } from "../enums/enum-values"

export const SYNC_EVENT_TYPE = {
  orderCreated: "OrderCreated",
  orderVoided: "OrderVoided",
  expenseCreated: "ExpenseCreated",
} as const

export type SyncEventType = EnumValue<typeof SYNC_EVENT_TYPE>

// The client removes an outbox entry only on `accepted` or `duplicate`.
export const SYNC_RESULT = {
  accepted: "accepted",
  duplicate: "duplicate",
  conflict: "conflict",
  rejected: "rejected",
} as const

export const syncResultSchema = z.enum(SYNC_RESULT)

export type SyncResult = EnumValue<typeof SYNC_RESULT>

export const SYNC_REJECTION_REASON = {
  invalidEvent: "invalid_event",
  hashMismatch: "hash_mismatch",
  unknownDevice: "unknown_device",
  invalidPaymentForChannel: "invalid_payment_for_channel",
  invalidExternalRef: "invalid_external_ref",
  invalidTotals: "invalid_totals",
  invalidCash: "invalid_cash",
  invalidBusinessDate: "invalid_business_date",
  unknownVariant: "unknown_variant",
  folioTaken: "folio_taken",
  orderNotFound: "order_not_found",
} as const

export const syncRejectionReasonSchema = z.enum(SYNC_REJECTION_REASON)

export type SyncRejectionReason = EnumValue<typeof SYNC_REJECTION_REASON>
