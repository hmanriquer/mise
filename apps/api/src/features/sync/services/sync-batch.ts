import {
  type ExpenseCreatedEvent,
  type OrderCreatedEvent,
  type OrderFlag,
  type OrderVoidedEvent,
  SYNC_EVENT_TYPE,
  SYNC_RESULT,
  type SyncEvent,
} from "@workspace/contracts"
import type { AuditEntry, AuditLogRow } from "../../shared"
import { decideExpenseCreated } from "../helpers/decide-expense-created"
import { decideOrderCreated } from "../helpers/decide-order-created"
import { decideOrderVoided } from "../helpers/decide-order-voided"
import { folioKey } from "../helpers/folio-key"
import { conflictAuditEntry, voidAuditEntry } from "../helpers/sync-audit-entries"
import { toExpenseRow, toOrderItemRows, toOrderRow, toOrderVoidRow } from "../helpers/to-sync-rows"
import type { EventDecision } from "../types/event-decision"
import type { SyncWritePlan } from "../types/sync-rows"
import type { SyncState } from "../types/sync-state"

type SyncBatchContext = {
  nowMs: number
  toAuditRow: (entry: AuditEntry) => AuditLogRow
}

// Decides each event in arrival order and records accepted ones in the state, so a void
// sees an order accepted earlier in the same batch and a repeated id reads as a retry.
export function createSyncBatch(state: SyncState, { nowMs, toAuditRow }: SyncBatchContext) {
  const plan: SyncWritePlan = {
    orders: [],
    orderItems: [],
    expenses: [],
    orderVoids: [],
    auditLogs: [],
  }

  function acceptOrder(event: OrderCreatedEvent, flags: OrderFlag[]): void {
    const device = state.devices.get(event.deviceId)
    if (!device) {
      throw new Error("An order was accepted for a device the batch does not know")
    }
    const deviceCode = device.code
    state.orders.set(event.id, { payloadHash: event.payloadHash, voided: false })
    state.orderIdsByFolio.set(folioKey(event), event.id)
    plan.orders.push(toOrderRow(event, { deviceCode, flags, receivedAt: nowMs }))
    plan.orderItems.push(...toOrderItemRows(event))
  }

  function acceptVoid(event: OrderVoidedEvent): void {
    const target = state.orders.get(event.orderId)
    if (target) {
      state.orders.set(event.orderId, { ...target, voided: true })
    }
    state.voidHashes.set(event.id, event.payloadHash)
    plan.orderVoids.push(toOrderVoidRow(event, nowMs))
    plan.auditLogs.push(toAuditRow(voidAuditEntry(event)))
  }

  function acceptExpense(event: ExpenseCreatedEvent): void {
    state.expenseHashes.set(event.id, event.payloadHash)
    plan.expenses.push(toExpenseRow(event, nowMs))
  }

  function decideAndRecord(event: SyncEvent): EventDecision {
    if (event.type === SYNC_EVENT_TYPE.orderCreated) {
      const decision = decideOrderCreated(event, state, nowMs)
      if (decision.result === SYNC_RESULT.accepted) acceptOrder(event, decision.flags)
      return decision
    }
    if (event.type === SYNC_EVENT_TYPE.orderVoided) {
      const decision = decideOrderVoided(event, state)
      if (decision.result === SYNC_RESULT.accepted) acceptVoid(event)
      return decision
    }
    const decision = decideExpenseCreated(event, state)
    if (decision.result === SYNC_RESULT.accepted) acceptExpense(event)
    return decision
  }

  return {
    plan,
    process(event: SyncEvent): EventDecision {
      const decision = decideAndRecord(event)
      if (decision.result === SYNC_RESULT.conflict) {
        plan.auditLogs.push(toAuditRow(conflictAuditEntry(event)))
      }
      return decision
    },
  }
}
