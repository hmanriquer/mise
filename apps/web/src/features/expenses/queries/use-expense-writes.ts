import { useMutation, useQueryClient } from "@tanstack/react-query"
import type { Expense } from "@workspace/contracts"
import { DASHBOARD_QUERY_KEYS } from "@/features/dashboard"
import { useApiClient, useClock } from "@/features/shared"
import { toExpenseDraft, toExpenseUpdate } from "../helpers/expense-form-values"
import { useExpenseRecorder } from "../providers/expense-recorder-provider"
import type { ExpenseFormValues } from "../types/expense-form"
import { EXPENSE_WRITE } from "../types/expense-write"
import { EXPENSES_QUERY_KEYS } from "./expense-queries"
import { deleteExpense, updateExpense } from "./expense-requests"

// TanStack Query pauses mutations offline by default. Recording must not wait (it only writes
// to the outbox), and an edit that cannot reach the server should say so, not spin.
const RUN_ONLINE_OR_NOT = { networkMode: "always" } as const

interface ExpenseEdit {
  expense: Expense
  values: ExpenseFormValues
}

// Recording goes through the outbox (offline too); editing and deleting are online, at the
// version on screen. Whatever reached the server refreshes the list and the tablero.
export function useExpenseWrites() {
  const api = useApiClient()
  const clock = useClock()
  const recorder = useExpenseRecorder()
  const queryClient = useQueryClient()

  function refreshAfter<Result extends { outcome: string }>(result: Result): Result {
    if (result.outcome !== EXPENSE_WRITE.failed) {
      void queryClient.invalidateQueries({ queryKey: EXPENSES_QUERY_KEYS.all })
      void queryClient.invalidateQueries({ queryKey: DASHBOARD_QUERY_KEYS.all })
    }
    return result
  }

  const record = useMutation({
    ...RUN_ONLINE_OR_NOT,
    mutationFn: (values: ExpenseFormValues) =>
      recorder.enqueueExpense(toExpenseDraft(values, clock.now())),
  })
  const save = useMutation({
    ...RUN_ONLINE_OR_NOT,
    mutationFn: async ({ expense, values }: ExpenseEdit) =>
      refreshAfter(
        await updateExpense(api, expense.id, toExpenseUpdate(values, expense, clock.now())),
      ),
  })
  const remove = useMutation({
    ...RUN_ONLINE_OR_NOT,
    mutationFn: async (expense: Expense) => refreshAfter(await deleteExpense(api, expense)),
  })

  return { record, save, remove }
}
