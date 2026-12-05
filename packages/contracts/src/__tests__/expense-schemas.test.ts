import { describe, expect, it } from "vitest"
import { FIRST_PAGE } from "../api/pagination"
import { EXPENSE_CATEGORY } from "../enums/expense-category"
import {
  deleteExpenseQuerySchema,
  expenseListQuerySchema,
  updateExpenseRequestSchema,
} from "../expenses/expense-schemas"
import { EXPENSE_MAX_CENTS } from "../sync/sync-constants"

describe("expenseListQuerySchema", () => {
  it("reads the range, an optional category and the page", () => {
    const query = { from: "2026-11-01", to: "2026-11-30", category: EXPENSE_CATEGORY.packaging }

    expect(expenseListQuerySchema.parse(query)).toEqual({ ...query, page: FIRST_PAGE })
  })

  it.each([
    { from: "2026-11-30", to: "2026-11-01" },
    { from: "2026-11-01", to: "2026-11-30", category: "rent" },
  ])("rejects %o", (query) => {
    expect(expenseListQuerySchema.safeParse(query).success).toBe(false)
  })
})

describe("updateExpenseRequestSchema", () => {
  it("accepts any subset of the editable fields with the loaded version", () => {
    const request = { version: 2, amountCents: 12_345, supplier: null }

    expect(updateExpenseRequestSchema.parse(request)).toEqual(request)
  })

  it.each([
    { version: 1 },
    { amountCents: 100 },
    { version: 0, amountCents: 100 },
    { version: 1, amountCents: 0 },
    { version: 1, amountCents: EXPENSE_MAX_CENTS + 1 },
    { version: 1, amountCents: 10.5 },
    { version: 1, description: "   " },
    { version: 1, category: "rent" },
  ])("rejects %o", (request) => {
    expect(updateExpenseRequestSchema.safeParse(request).success).toBe(false)
  })

  it("accepts the largest allowed amount", () => {
    const request = { version: 1, amountCents: EXPENSE_MAX_CENTS }

    expect(updateExpenseRequestSchema.safeParse(request).success).toBe(true)
  })
})

describe("deleteExpenseQuerySchema", () => {
  it("reads the version from the query string", () => {
    expect(deleteExpenseQuerySchema.parse({ version: "3" })).toEqual({ version: 3 })
  })

  it.each([{}, { version: "0" }, { version: "uno" }])("rejects %o", (query) => {
    expect(deleteExpenseQuerySchema.safeParse(query).success).toBe(false)
  })
})
