import { formatCentsAsDecimal, toCents } from "@workspace/contracts"

const EMPTY = ""

// What a price or cost input shows: plain pesos ("45.00"), empty while the value is unknown.
export function toMoneyInput(cents: number | null | undefined): string {
  return cents === null || cents === undefined ? EMPTY : formatCentsAsDecimal(cents)
}

// The cents of a validated money input; null when it was left empty.
export function parseMoneyInput(text: string): number | null {
  return text.trim() === EMPTY ? null : parseRequiredMoneyInput(text)
}

// The cents of a validated money input that cannot be empty.
export function parseRequiredMoneyInput(text: string): number {
  return toCents(Number(text.trim()))
}
