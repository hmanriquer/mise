import type { Expense } from "@workspace/contracts"
import { useApiClient } from "@/features/shared"
import { EXPENSES_COPY } from "../constants/copy"
import { CLOSED_EDITOR, reloadAfterConflict } from "../helpers/expense-editor-transitions"
import { EXPENSE_TOASTS } from "../helpers/expense-toasts"
import type { ExpenseEditor } from "../types/expense-editor"
import {
  EXPENSE_WRITE,
  type ExpenseDeleteResult,
  type ExpenseSaveResult,
} from "../types/expense-write"
import { fetchExpense } from "./expense-requests"

// What the screen does once an online edit or delete answers: close, reload the expense after
// a 409 so the owner sees what changed, or say why nothing was written.
export function useExpenseOutcomes(onEditorChange: (editor: ExpenseEditor) => void) {
  const api = useApiClient()

  function closeAsMissing() {
    EXPENSE_TOASTS.missing()
    onEditorChange(CLOSED_EDITOR)
  }

  async function reloadStale(expense: Expense) {
    try {
      const fresh = await fetchExpense(api, expense.id)
      fresh === null ? closeAsMissing() : onEditorChange(reloadAfterConflict(fresh))
    } catch {
      EXPENSE_TOASTS.notSaved()
    }
  }

  return {
    // Returns why the form wrote nothing, for it to show; null when there is nothing to show.
    async afterSave(expense: Expense, result: ExpenseSaveResult): Promise<string | null> {
      switch (result.outcome) {
        case EXPENSE_WRITE.saved:
          EXPENSE_TOASTS.saved()
          onEditorChange(CLOSED_EDITOR)
          return null
        case EXPENSE_WRITE.conflict:
          await reloadStale(expense)
          return null
        case EXPENSE_WRITE.notFound:
          closeAsMissing()
          return null
        case EXPENSE_WRITE.failed:
          return EXPENSES_COPY.form.failures.notSaved
      }
    },

    async afterDelete(expense: Expense, result: ExpenseDeleteResult): Promise<void> {
      switch (result.outcome) {
        case EXPENSE_WRITE.deleted:
          EXPENSE_TOASTS.deleted()
          onEditorChange(CLOSED_EDITOR)
          return
        case EXPENSE_WRITE.conflict:
          await reloadStale(expense)
          return
        case EXPENSE_WRITE.notFound:
          closeAsMissing()
          return
        case EXPENSE_WRITE.failed:
          EXPENSE_TOASTS.deleteFailed()
      }
    },
  }
}
