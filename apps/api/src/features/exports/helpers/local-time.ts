import { BUSINESS_TIME_ZONE } from "@workspace/contracts"

const LOCAL_TIME_LOCALE = "es-MX"

// 24-hour "HH:mm" on the business's clock, next to the business date.
const localTimeFormatter = new Intl.DateTimeFormat(LOCAL_TIME_LOCALE, {
  timeZone: BUSINESS_TIME_ZONE,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
})

export function formatLocalTime(epochMs: number): string {
  return localTimeFormatter.format(epochMs)
}
