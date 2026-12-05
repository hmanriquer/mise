import type { Expense } from "@workspace/contracts"

// How an online edit or delete ended.
export const EXPENSE_WRITE = {
  saved: "saved",
  deleted: "deleted",
  // 409: the expense changed on another device since it was loaded.
  conflict: "conflict",
  // 404: it was deleted on another device.
  notFound: "not_found",
  // Nothing was written: no connection, a timeout or an unexpected answer.
  failed: "failed",
} as const

type Unwritten =
  | { outcome: typeof EXPENSE_WRITE.conflict }
  | { outcome: typeof EXPENSE_WRITE.notFound }
  | { outcome: typeof EXPENSE_WRITE.failed }

export type ExpenseSaveResult =
  | { outcome: typeof EXPENSE_WRITE.saved; expense: Expense }
  | Unwritten

export type ExpenseDeleteResult = { outcome: typeof EXPENSE_WRITE.deleted } | Unwritten
