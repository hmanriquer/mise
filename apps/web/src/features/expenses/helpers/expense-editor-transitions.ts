import type { Expense } from "@workspace/contracts"
import { EXPENSE_EDITOR, type ExpenseEditor } from "../types/expense-editor"

export const CLOSED_EDITOR: ExpenseEditor = { kind: EXPENSE_EDITOR.closed }

export function startCreating(): ExpenseEditor {
  return { kind: EXPENSE_EDITOR.creating }
}

export function startEditing(expense: Expense): ExpenseEditor {
  return { kind: EXPENSE_EDITOR.editing, expense }
}

export function reloadAfterConflict(fresh: Expense): ExpenseEditor {
  return { kind: EXPENSE_EDITOR.conflict, expense: fresh }
}

// A conflict is resolved by saving the reloaded expense, so editing goes on from it.
export function editedExpenseOf(editor: ExpenseEditor): Expense | null {
  return editor.kind === EXPENSE_EDITOR.editing || editor.kind === EXPENSE_EDITOR.conflict
    ? editor.expense
    : null
}
