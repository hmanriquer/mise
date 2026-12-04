import type { Expense } from "@workspace/contracts"

export const EXPENSE_EDITOR = {
  closed: "closed",
  // "Registrar gasto": works offline, through the outbox.
  creating: "creating",
  // "Editar gasto": online only, at the version it was loaded.
  editing: "editing",
  // A save or delete hit a 409: the editor shows the reloaded expense and says why.
  conflict: "conflict",
} as const

export type ExpenseEditor =
  | { kind: typeof EXPENSE_EDITOR.closed }
  | { kind: typeof EXPENSE_EDITOR.creating }
  | { kind: typeof EXPENSE_EDITOR.editing; expense: Expense }
  | { kind: typeof EXPENSE_EDITOR.conflict; expense: Expense }
