import { EXPENSE_CATEGORY } from "@workspace/contracts"
import { describe, expect, it } from "vitest"
import { countItems, toExpenseTotals } from "../helpers/expense-totals"

const ROWS = [
  { category: EXPENSE_CATEGORY.utilities, amountCents: 4200, itemCount: 1 },
  { category: EXPENSE_CATEGORY.supplies, amountCents: 23_200, itemCount: 2 },
]

describe("expense totals", () => {
  it("lists every category in enum order, zero when nothing was spent", () => {
    expect(toExpenseTotals(ROWS)).toEqual({
      totalCents: 27_400,
      byCategory: [
        { category: EXPENSE_CATEGORY.supplies, amountCents: 23_200 },
        { category: EXPENSE_CATEGORY.packaging, amountCents: 0 },
        { category: EXPENSE_CATEGORY.utilities, amountCents: 4200 },
        { category: EXPENSE_CATEGORY.other, amountCents: 0 },
      ],
    })
  })

  it("adds up the expenses of every category", () => {
    expect(countItems(ROWS)).toBe(3)
    expect(countItems([])).toBe(0)
  })
})
