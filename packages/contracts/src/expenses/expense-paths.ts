// Under `${API_PATH_PREFIX}${API_VERSION_PREFIX}`. Expenses are created only through sync
// (ExpenseCreated), so they work offline; reading, editing and deleting are online only.
export const EXPENSES_PATH = "/expenses"
export const EXPENSE_PATH = `${EXPENSES_PATH}/:id` as const
// DELETE carries the expected version in the query string, not in a body.
export const EXPENSE_VERSION_QUERY_PARAM = "version"

export function expensePath(expenseId: string): string {
  return `${EXPENSES_PATH}/${encodeURIComponent(expenseId)}`
}

export function deleteExpensePath(expenseId: string, version: number): string {
  const query = new URLSearchParams({ [EXPENSE_VERSION_QUERY_PARAM]: String(version) })
  return `${expensePath(expenseId)}?${query}`
}

export const EXPENSE_ERROR = {
  // Unknown or already deleted.
  notFound: "expense_not_found",
  // The expense changed on another device since it was loaded: reload it.
  versionConflict: "expense_version_conflict",
} as const
