import { changeCents, toCents } from "@workspace/contracts"
import { RECEIVED_AMOUNT_PATTERN } from "../constants/checkout-settings"

export const CASH_STATE = {
  covered: "covered",
  short: "short",
} as const

export type CashChange =
  | { state: typeof CASH_STATE.covered; changeCents: number }
  | { state: typeof CASH_STATE.short; missingCents: number }

// What the owner typed in "Recibido", in integer centavos; null when it is not an amount.
export function parseReceivedCents(text: string): number | null {
  const trimmed = text.trim()
  if (!RECEIVED_AMOUNT_PATTERN.test(trimmed)) {
    return null
  }
  return toCents(Number(trimmed))
}

// Nothing readable received counts as nothing received: the sale cannot be confirmed yet.
export function cashChange(receivedCents: number | null, totalCents: number): CashChange {
  const change = changeCents(receivedCents ?? 0, totalCents)
  if (change < 0) {
    return { state: CASH_STATE.short, missingCents: -change }
  }
  return { state: CASH_STATE.covered, changeCents: change }
}
