import { EXPENSE_CATEGORY, type Expense } from "@workspace/contracts"
import { describe, expect, it } from "vitest"
import { planExpenseEdit } from "../helpers/plan-expense-edit"

const NOW = Date.parse("2026-11-20T18:00:00.000Z")
// 2026-11-19 23:30 in Mexico City, already 2026-11-20 in UTC.
const LATE_NIGHT = Date.parse("2026-11-20T05:30:00.000Z")

function storedExpense(overrides: Partial<Expense> = {}): Expense {
  return {
    id: "expense-1",
    deviceId: "device-1",
    category: EXPENSE_CATEGORY.supplies,
    amountCents: 25_000,
    description: "Salchichas",
    supplier: "Costco",
    spentAt: Date.parse("2026-11-18T18:00:00.000Z"),
    businessDate: "2026-11-18",
    version: 3,
    createdAt: NOW,
    updatedAt: NOW,
    ...overrides,
  }
}

describe("planExpenseEdit", () => {
  it("bumps the version and stamps the update time", () => {
    const { changes } = planExpenseEdit(storedExpense(), { version: 3, amountCents: 30_000 }, NOW)

    expect(changes).toMatchObject({ amountCents: 30_000, version: 4, updatedAt: NOW })
  })

  it("keeps every field the request leaves out", () => {
    const current = storedExpense()

    const { changes } = planExpenseEdit(current, { version: 3, description: "Queso" }, NOW)

    expect(changes).toMatchObject({
      category: current.category,
      amountCents: current.amountCents,
      description: "Queso",
      supplier: current.supplier,
      spentAt: current.spentAt,
      businessDate: current.businessDate,
    })
  })

  it("moves the business date with spentAt, in Mexico City time", () => {
    const { changes } = planExpenseEdit(storedExpense(), { version: 3, spentAt: LATE_NIGHT }, NOW)

    expect(changes).toMatchObject({ spentAt: LATE_NIGHT, businessDate: "2026-11-19" })
  })

  it("clears the supplier with null", () => {
    const { changes } = planExpenseEdit(storedExpense(), { version: 3, supplier: null }, NOW)

    expect(changes.supplier).toBeNull()
  })

  it("audits the old and new value of each changed field only", () => {
    const request = {
      version: 3,
      category: EXPENSE_CATEGORY.packaging,
      amountCents: 25_000,
      supplier: null,
    }

    const { details } = planExpenseEdit(storedExpense(), request, NOW)

    expect(details).toEqual({
      version: 4,
      categoryBefore: EXPENSE_CATEGORY.supplies,
      categoryAfter: EXPENSE_CATEGORY.packaging,
      supplierBefore: "Costco",
      supplierAfter: null,
    })
  })
})
