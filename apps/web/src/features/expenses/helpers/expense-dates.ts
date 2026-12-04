import { type BusinessDate, REPORT_PERIOD } from "@workspace/contracts"
import { formatPeriodLabel } from "@/features/dashboard"
import { EXPENSES_COPY } from "../constants/copy"

const DATE_LOCALE = "es-MX"

function lowerFirst(text: string): string {
  return text.charAt(0).toLocaleLowerCase(DATE_LOCALE) + text.slice(1)
}

// The date button: "Hoy, viernes 20 de noviembre" or "Miércoles 18 de noviembre".
export function expenseDateLabel(date: BusinessDate, today: BusinessDate): string {
  const label = formatPeriodLabel(REPORT_PERIOD.day, { from: date, to: date }, today)
  return date === today ? EXPENSES_COPY.form.today(lowerFirst(label)) : label
}
