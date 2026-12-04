import type { BusinessDate } from "@workspace/contracts"

// 18:00 UTC is midday in Mexico City, so the business date never depends on the hour.
const MIDDAY_SUFFIX = "T18:00:00.000Z"
const MS_PER_MINUTE = 60_000

export function middayOn(date: BusinessDate, minutesLater = 0): number {
  return Date.parse(`${date}${MIDDAY_SUFFIX}`) + minutesLater * MS_PER_MINUTE
}
