import type {
  Expense,
  ExpenseCategory,
  ExpenseEditableField,
  ExpenseListQuery,
} from "@workspace/contracts"

export type ExpenseListFilters = Omit<ExpenseListQuery, "page">

export type CategoryTotalRow = { category: ExpenseCategory; amountCents: number; itemCount: number }

// The version an edit or delete was loaded at: the write applies only while it still holds.
export type ExpenseVersionGuard = Pick<Expense, "id" | "version">

export type EditableExpense = Pick<Expense, ExpenseEditableField>

// The edited expense as written: its fields, the date they imply and the next version.
export type ExpenseEditChanges = EditableExpense &
  Pick<Expense, "businessDate" | "version" | "updatedAt">

export type ExpenseDeleteChanges = Pick<Expense, "version" | "updatedAt"> & { deletedAt: number }
