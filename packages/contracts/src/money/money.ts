import { z } from "zod"

export const CENTS_PER_PESO = 100
export const MONEY_LOCALE = "es-MX"
export const MONEY_CURRENCY = "MXN"
// Rounding to 15 significant digits first drops float noise such as 1.005 * 100 = 100.49999…
const FLOAT_SAFE_PRECISION = 15
const CENTS_DIGITS = 2
const CENTS_PAD = "0"
const NEGATIVE_SIGN = "-"

const mxnFormatter = new Intl.NumberFormat(MONEY_LOCALE, {
  style: "currency",
  currency: MONEY_CURRENCY,
})

export const centsSchema = z.number().int().nonnegative()

export function toCents(pesos: number): number {
  if (!Number.isFinite(pesos)) {
    throw new RangeError(`Cannot convert ${pesos} pesos to cents`)
  }
  return Math.round(Number((pesos * CENTS_PER_PESO).toPrecision(FLOAT_SAFE_PRECISION)))
}

function assertIntegerCents(cents: number): void {
  if (!Number.isSafeInteger(cents)) {
    throw new RangeError(`Money must be integer cents, got ${cents}`)
  }
}

export function formatMxn(cents: number): string {
  assertIntegerCents(cents)
  return mxnFormatter.format(cents / CENTS_PER_PESO)
}

// Plain decimal pesos ("1234.50"): no symbol or grouping, so spreadsheets read a number.
// Integer math only, so no float rounding can creep in.
export function formatCentsAsDecimal(cents: number): string {
  assertIntegerCents(cents)
  const sign = cents < 0 ? NEGATIVE_SIGN : ""
  const absoluteCents = Math.abs(cents)
  const pesos = Math.trunc(absoluteCents / CENTS_PER_PESO)
  const remainder = String(absoluteCents % CENTS_PER_PESO).padStart(CENTS_DIGITS, CENTS_PAD)
  return `${sign}${pesos}.${remainder}`
}
