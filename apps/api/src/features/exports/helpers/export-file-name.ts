import type { DateRange } from "@workspace/contracts"
import { CSV_EXTENSION, FILE_NAME_SEPARATOR } from "../constants/export-settings"

// e.g. pedidos_2026-11-01_2026-11-30.csv: ASCII only, so no header encoding is needed.
export function exportFileName(prefix: string, range: DateRange): string {
  return [prefix, range.from, range.to].join(FILE_NAME_SEPARATOR) + CSV_EXTENSION
}
