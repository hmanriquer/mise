import {
  EXPENSE_CATEGORY,
  EXPENSE_MAX_CENTS,
  type Expense,
  formatCentsAsDecimal,
  toBusinessDate,
} from "@workspace/contracts"
import { describe, expect, it } from "vitest"
import { EXPENSES_COPY } from "../constants/copy"
import { parseExpenseAmount } from "../helpers/expense-amount"
import { expenseDateLabel } from "../helpers/expense-dates"
import {
  expenseFormValuesOf,
  newExpenseValues,
  spentAtFor,
  toExpenseDraft,
  toExpenseUpdate,
} from "../helpers/expense-form-values"
import { expenseFormSchema } from "../types/expense-form"

// Friday 20 November 2026, 21:50 in Mexico City.
const NOW = Date.parse("2026-11-21T03:50:00.000Z")
const TODAY = "2026-11-20"
const WEDNESDAY = "2026-11-18"

function buildExpense(overrides: Partial<Expense> = {}): Expense {
  const spentAt = Date.parse("2026-11-18T19:15:00.000Z")
  return {
    id: "0193a8f0-5c00-7000-8000-000000000004",
    deviceId: "device-a",
    category: EXPENSE_CATEGORY.supplies,
    amountCents: 67_000,
    description: "Harina, aceite y Flamin' Hot",
    supplier: "Abarrotes Doña Lupe",
    spentAt,
    businessDate: WEDNESDAY,
    version: 3,
    createdAt: spentAt,
    updatedAt: spentAt,
    ...overrides,
  }
}

describe("parseExpenseAmount", () => {
  it.each([
    ["350", 35_000],
    ["350.5", 35_050],
    [" 350.50 ", 35_050],
    ["0.01", 1],
    [formatCentsAsDecimal(EXPENSE_MAX_CENTS), EXPENSE_MAX_CENTS],
  ])("reads %j as %i centavos", (text, cents) => {
    expect(parseExpenseAmount(text)).toBe(cents)
  })

  it.each([
    "",
    "0",
    "0.00",
    "-5",
    "1.234",
    "12,50",
    "abc",
    formatCentsAsDecimal(EXPENSE_MAX_CENTS + 1),
  ])("rejects %j", (text) => {
    expect(parseExpenseAmount(text)).toBeNull()
  })
})

describe("expenseFormSchema", () => {
  it("accepts a filled form and reports each invalid field with its es-MX message", () => {
    expect(
      expenseFormSchema.safeParse({
        ...newExpenseValues(TODAY),
        amount: "350",
        description: "Aceite",
      }).success,
    ).toBe(true)

    const result = expenseFormSchema.safeParse({
      ...newExpenseValues(TODAY),
      amount: "0",
      description: "  ",
    })

    expect(result.error?.issues.map(({ path, message }) => [path[0], message])).toEqual([
      ["amount", EXPENSES_COPY.form.errors.amount],
      ["description", EXPENSES_COPY.form.errors.description],
    ])
  })
})

describe("spentAtFor", () => {
  it("keeps the current moment for today and lands inside any other picked day", () => {
    expect(spentAtFor(TODAY, NOW)).toBe(NOW)
    expect(toBusinessDate(spentAtFor(WEDNESDAY, NOW))).toBe(WEDNESDAY)
  })
})

describe("toExpenseDraft", () => {
  it("turns the typed form into an outbox draft in centavos, trimmed, without an empty supplier", () => {
    const values = {
      ...newExpenseValues(TODAY),
      amount: "350.00",
      description: "  Aceite y harina ",
      supplier: "   ",
    }

    expect(toExpenseDraft(values, NOW)).toEqual({
      category: EXPENSE_CATEGORY.supplies,
      amountCents: 35_000,
      description: "Aceite y harina",
      supplier: null,
      spentAt: NOW,
    })
  })
})

describe("toExpenseUpdate", () => {
  it("sends the loaded version and keeps spentAt while the date is unchanged", () => {
    const expense = buildExpense()
    const values = { ...expenseFormValuesOf(expense), amount: "310.50" }

    expect(toExpenseUpdate(values, expense, NOW)).toEqual({
      version: expense.version,
      category: expense.category,
      amountCents: 31_050,
      description: expense.description,
      supplier: expense.supplier,
      spentAt: expense.spentAt,
    })
  })

  it("moves spentAt into a newly picked day", () => {
    const expense = buildExpense()
    const update = toExpenseUpdate({ ...expenseFormValuesOf(expense), date: TODAY }, expense, NOW)

    expect(update.spentAt).toBe(NOW)
  })
})

describe("expenseFormValuesOf", () => {
  it("shows the amount with two decimals and an absent supplier as empty", () => {
    expect(expenseFormValuesOf(buildExpense({ supplier: null }))).toEqual({
      amount: "670.00",
      date: WEDNESDAY,
      category: EXPENSE_CATEGORY.supplies,
      description: "Harina, aceite y Flamin' Hot",
      supplier: "",
    })
  })
})

describe("expenseDateLabel", () => {
  it("says Hoy for today and names any other day", () => {
    expect(expenseDateLabel(TODAY, TODAY)).toBe("Hoy, viernes 20 de noviembre")
    expect(expenseDateLabel(WEDNESDAY, TODAY)).toBe("Miércoles 18 de noviembre")
  })
})
