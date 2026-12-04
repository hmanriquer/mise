import {
  type ExpenseCreatedEvent,
  findExpenseViolation,
  SYNC_REJECTION_REASON,
} from "@workspace/contracts"
import type { EventDecision } from "../types/event-decision"
import type { SyncState } from "../types/sync-state"
import { accepted, compareWithStored, rejected } from "./decisions"

type ExpenseState = Pick<SyncState, "devices" | "expenseHashes">

export function decideExpenseCreated(
  expense: ExpenseCreatedEvent,
  state: ExpenseState,
): EventDecision {
  const storedHash = state.expenseHashes.get(expense.id)
  if (storedHash !== undefined) {
    return compareWithStored(storedHash, expense.payloadHash)
  }
  if (!state.devices.has(expense.deviceId)) {
    return rejected(SYNC_REJECTION_REASON.unknownDevice)
  }
  const violation = findExpenseViolation(expense)
  return violation ? rejected(violation) : accepted()
}
