import { createContext, useContext } from "react"
import type { ExpenseDraft } from "@/features/sync"

// Where a new expense is written first, online or not: the outbox in the app, a fake in tests.
export interface ExpenseRecorder {
  enqueueExpense(draft: ExpenseDraft): Promise<unknown>
}

const ExpenseRecorderContext = createContext<ExpenseRecorder | null>(null)

export const ExpenseRecorderProvider = ExpenseRecorderContext

export function useExpenseRecorder(): ExpenseRecorder {
  const recorder = useContext(ExpenseRecorderContext)
  if (recorder === null) {
    throw new Error("useExpenseRecorder must be used inside ExpenseRecorderProvider")
  }
  return recorder
}
