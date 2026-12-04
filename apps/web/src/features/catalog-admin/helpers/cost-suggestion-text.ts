import {
  BUSINESS_TIME_ZONE,
  type CostSuggestion,
  type CostSuggestionProgress,
  type DateRange,
  formatMxn,
} from "@workspace/contracts"
import { CATALOG_ADMIN_COPY } from "../constants/copy"

const COPY = CATALOG_ADMIN_COPY.suggest
const LOCALE = "es-MX"
const PERCENT = 100
const ONE = 1
const LABEL_SEPARATOR = " · "
// Noon keeps a YYYY-MM-DD on its own calendar day in the business time zone.
const NOON_UTC = "T18:00:00Z"

const dayFormat = new Intl.DateTimeFormat(LOCALE, { day: "numeric", timeZone: BUSINESS_TIME_ZONE })
const dayMonthFormat = new Intl.DateTimeFormat(LOCALE, {
  day: "numeric",
  month: "long",
  timeZone: BUSINESS_TIME_ZONE,
})
const dayMonthYearFormat = new Intl.DateTimeFormat(LOCALE, {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: BUSINESS_TIME_ZONE,
})

function toDate(businessDate: string): Date {
  return new Date(`${businessDate}${NOON_UTC}`)
}

function yearOf(businessDate: string): string {
  return businessDate.slice(0, businessDate.indexOf("-"))
}

function monthOf(businessDate: string): string {
  return businessDate.slice(0, businessDate.lastIndexOf("-"))
}

// "del 9 al 20 de noviembre", "del 28 de octubre al 20 de noviembre" or "el 20 de noviembre".
export function formatSuggestionRange({ from, to }: DateRange): string {
  if (from === to) {
    return COPY.sameDay(dayMonthFormat.format(toDate(to)))
  }
  if (yearOf(from) !== yearOf(to)) {
    return COPY.dayRange(
      dayMonthYearFormat.format(toDate(from)),
      dayMonthYearFormat.format(toDate(to)),
    )
  }
  const fromFormat = monthOf(from) === monthOf(to) ? dayFormat : dayMonthFormat
  return COPY.dayRange(fromFormat.format(toDate(from)), dayMonthFormat.format(toDate(to)))
}

// The supplies each peso of counter sales used, e.g. $0.25 (25%).
export function describeRatio(ratio: number): string {
  return COPY.ratio(formatMxn(Math.round(ratio * PERCENT)), Math.round(ratio * PERCENT))
}

// "Faltan 22 pedidos y 3 días." Without supply spend there is no ratio to apply either.
export function describeMissingSample(progress: CostSuggestionProgress): string {
  const missingOrders = Math.max(progress.requiredOrders - progress.orderCount, 0)
  const missingDays = Math.max(progress.requiredDays - progress.salesDays, 0)
  const parts = [
    ...(missingOrders > 0
      ? [{ count: missingOrders, text: COPY.missingOrders(missingOrders) }]
      : []),
    ...(missingDays > 0 ? [{ count: missingDays, text: COPY.missingDays(missingDays) }] : []),
  ]
  const [onlyPart] = parts
  if (onlyPart === undefined) {
    return COPY.noSupplies
  }
  if (parts.length === ONE && onlyPart.count === ONE) {
    return COPY.missingSingular(onlyPart.text)
  }
  return COPY.missingPlural(parts.map((part) => part.text).join(COPY.and))
}

// "Banderilla · Sencilla · Queso"; a simple product's only variant carries its own name.
export function suggestionLabel({ productName, label }: CostSuggestion): string {
  return label === productName ? label : `${productName}${LABEL_SEPARATOR}${label}`
}
