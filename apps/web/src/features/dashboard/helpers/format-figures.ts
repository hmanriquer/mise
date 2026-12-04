import { CENTS_PER_PESO, MONEY_CURRENCY, MONEY_LOCALE } from "@workspace/contracts"

const PERCENT_SIGN = "%"
const SHARE_DECIMALS = 1
const NO_DECIMALS = 0
const SHOW_SIGN = "exceptZero"

const signedNumberFormatter = new Intl.NumberFormat(MONEY_LOCALE, { signDisplay: SHOW_SIGN })
const shareFormatter = new Intl.NumberFormat(MONEY_LOCALE, {
  maximumFractionDigits: SHARE_DECIMALS,
})
const countFormatter = new Intl.NumberFormat(MONEY_LOCALE)
const signedMoneyFormatter = new Intl.NumberFormat(MONEY_LOCALE, {
  style: "currency",
  currency: MONEY_CURRENCY,
  signDisplay: SHOW_SIGN,
})
const wholeMoneyFormatter = new Intl.NumberFormat(MONEY_LOCALE, {
  style: "currency",
  currency: MONEY_CURRENCY,
  maximumFractionDigits: NO_DECIMALS,
})

// These only format numbers the API already computed; the cents-to-pesos step is display only.
function toPesos(cents: number): number {
  return cents / CENTS_PER_PESO
}

// "+14%", "-5%", "0%".
export function formatSignedPercent(pct: number): string {
  return `${signedNumberFormatter.format(pct)}${PERCENT_SIGN}`
}

// "55.1%".
export function formatSharePercent(pct: number): string {
  return `${shareFormatter.format(pct)}${PERCENT_SIGN}`
}

// "+$1,075.00", "-$143.00".
export function formatSignedMxn(cents: number): string {
  return signedMoneyFormatter.format(toPesos(cents))
}

// "$2,600", for chart axes.
export function formatWholeMxn(cents: number): string {
  return wholeMoneyFormatter.format(toPesos(cents))
}

// "1,234".
export function formatCount(count: number): string {
  return countFormatter.format(count)
}

// "+5", "-3".
export function formatSignedCount(count: number): string {
  return signedNumberFormatter.format(count)
}
