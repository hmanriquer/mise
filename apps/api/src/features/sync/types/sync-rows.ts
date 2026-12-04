import type { expense, order, orderItem, orderVoid } from "@workspace/db"
import type { AuditLogRow } from "../../shared"

export type OrderRow = typeof order.$inferInsert
export type OrderItemRow = typeof orderItem.$inferInsert
export type OrderVoidRow = typeof orderVoid.$inferInsert
export type ExpenseRow = typeof expense.$inferInsert

// Everything a batch writes, in the order the statements must run.
export type SyncWritePlan = {
  orders: OrderRow[]
  orderItems: OrderItemRow[]
  expenses: ExpenseRow[]
  orderVoids: OrderVoidRow[]
  auditLogs: AuditLogRow[]
}
