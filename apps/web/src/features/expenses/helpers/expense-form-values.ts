import {
  type BusinessDate,
  EXPENSE_CATEGORY,
  type Expense,
  formatCentsAsDecimal,
  toBusinessDate,
  type UpdateExpenseRequest,
} from "@workspace/contracts"
import type { ExpenseDraft } from "@/features/sync"
import { PICKED_DAY_TIME_SUFFIX } from "../constants/expense-settings"
import type { ExpenseFormValues } from "../types/expense-form"
import { requireExpenseAmount } from "./expense-amount"

type ExpenseFields = Omit<UpdateExpenseRequest, "version">

// Today keeps the moment it was recorded; another day gets a fixed time inside that day.
export function spentAtFor(date: BusinessDate, now: number): number {
  return toBusinessDate(now) === date ? now : Date.parse(`${date}${PICKED_DAY_TIME_SUFFIX}`)
}

export function newExpenseValues(today: BusinessDate): ExpenseFormValues {
  return {
    amount: "",
    date: today,
    category: EXPENSE_CATEGORY.supplies,
    description: "",
    supplier: "",
  }
}

export function expenseFormValuesOf(expense: Expense): ExpenseFormValues {
  return {
    amount: formatCentsAsDecimal(expense.amountCents),
    date: expense.businessDate,
    category: expense.category,
    description: expense.description,
    supplier: expense.supplier ?? "",
  }
}

function toExpenseFields(values: ExpenseFormValues, spentAt: number) {
  const supplier = values.supplier.trim()
  return {
    category: values.category,
    amountCents: requireExpenseAmount(values.amount),
    description: values.description.trim(),
    supplier: supplier === "" ? null : supplier,
    spentAt,
  } satisfies ExpenseFields
}

// A new expense, for the outbox: it syncs as ExpenseCreated, online or not.
export function toExpenseDraft(values: ExpenseFormValues, now: number): ExpenseDraft {
  return toExpenseFields(values, spentAtFor(values.date, now))
}

// The PATCH body. An unchanged date keeps the original moment, so the order of the list holds.
export function toExpenseUpdate(
  values: ExpenseFormValues,
  expense: Expense,
  now: number,
): UpdateExpenseRequest {
  const spentAt =
    values.date === expense.businessDate ? expense.spentAt : spentAtFor(values.date, now)
  return { version: expense.version, ...toExpenseFields(values, spentAt) }
}
