import { EXPENSE_CATEGORY, type ExpenseTotals, enumValues } from "@workspace/contracts"
import type { CategoryTotalRow } from "../types/expense-rows"

function sum(values: readonly number[]): number {
  return values.reduce((total, value) => total + value, 0)
}

// The SQL sums per category, laid out with every category so the list shows the same rows
// in every period.
export function toExpenseTotals(rows: readonly CategoryTotalRow[]): ExpenseTotals {
  return {
    totalCents: sum(rows.map((row) => row.amountCents)),
    byCategory: enumValues(EXPENSE_CATEGORY).map((category) => ({
      category,
      amountCents: sum(
        rows.filter((row) => row.category === category).map((row) => row.amountCents),
      ),
    })),
  }
}

export function countItems(rows: readonly CategoryTotalRow[]): number {
  return sum(rows.map((row) => row.itemCount))
}
