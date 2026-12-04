import { EXPENSE_MAX_CENTS, toCents } from "@workspace/contracts"
import { EXPENSE_AMOUNT_PATTERN } from "../constants/expense-settings"

// What the owner typed in "Monto", in integer centavos; null unless it is more than zero, at
// most EXPENSE_MAX_CENTS and has two decimals at most.
export function parseExpenseAmount(text: string): number | null {
  const trimmed = text.trim()
  if (!EXPENSE_AMOUNT_PATTERN.test(trimmed)) {
    return null
  }
  const cents = toCents(Number(trimmed))
  return cents > 0 && cents <= EXPENSE_MAX_CENTS ? cents : null
}

export function requireExpenseAmount(text: string): number {
  const cents = parseExpenseAmount(text)
  if (cents === null) {
    throw new RangeError(`"${text}" is not a valid expense amount`)
  }
  return cents
}
