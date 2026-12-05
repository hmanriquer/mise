import {
  deleteExpensePath,
  EXPENSES_PATH,
  type Expense,
  type ExpenseListQuery,
  type ExpenseListResponse,
  expenseListResponseSchema,
  expensePath,
  expenseSchema,
  type UpdateExpenseRequest,
} from "@workspace/contracts"
import type { KyInstance } from "ky"
import { HTTP_STATUS } from "@/features/shared"
import {
  EXPENSE_WRITE,
  type ExpenseDeleteResult,
  type ExpenseSaveResult,
} from "../types/expense-write"

const NO_HTTP_ERRORS = { throwHttpErrors: false } as const

// Query strings carry only the filters that are set.
function toSearchParams({ category, ...query }: ExpenseListQuery): Record<string, string | number> {
  return category === undefined ? query : { ...query, category }
}

export async function fetchExpenseList(
  api: KyInstance,
  query: ExpenseListQuery,
  signal?: AbortSignal,
): Promise<ExpenseListResponse> {
  const response = await api.get(EXPENSES_PATH, { searchParams: toSearchParams(query), signal })
  return expenseListResponseSchema.parse(await response.json())
}

// The expense as it is now; null once it was deleted. Throws when the API cannot be reached.
export async function fetchExpense(api: KyInstance, expenseId: string): Promise<Expense | null> {
  const response = await api.get(expensePath(expenseId), NO_HTTP_ERRORS)
  if (response.status === HTTP_STATUS.notFound) {
    return null
  }
  if (!response.ok) {
    throw new Error(`Loading expense ${expenseId} failed with ${response.status}`)
  }
  return expenseSchema.parse(await response.json())
}

function unwritten(response: Response) {
  if (response.status === HTTP_STATUS.conflict) {
    return { outcome: EXPENSE_WRITE.conflict } as const
  }
  if (response.status === HTTP_STATUS.notFound) {
    return { outcome: EXPENSE_WRITE.notFound } as const
  }
  return { outcome: EXPENSE_WRITE.failed } as const
}

export async function updateExpense(
  api: KyInstance,
  expenseId: string,
  request: UpdateExpenseRequest,
): Promise<ExpenseSaveResult> {
  try {
    const response = await api.patch(expensePath(expenseId), { json: request, ...NO_HTTP_ERRORS })
    if (!response.ok) {
      return unwritten(response)
    }
    return { outcome: EXPENSE_WRITE.saved, expense: expenseSchema.parse(await response.json()) }
  } catch {
    return { outcome: EXPENSE_WRITE.failed }
  }
}

export async function deleteExpense(
  api: KyInstance,
  expense: Pick<Expense, "id" | "version">,
): Promise<ExpenseDeleteResult> {
  try {
    const response = await api.delete(
      deleteExpensePath(expense.id, expense.version),
      NO_HTTP_ERRORS,
    )
    return response.ok ? { outcome: EXPENSE_WRITE.deleted } : unwritten(response)
  } catch {
    return { outcome: EXPENSE_WRITE.failed }
  }
}
