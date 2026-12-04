import { EXPORT_EXPENSES_PATH, EXPORT_ORDERS_PATH } from "@workspace/contracts"
import { EXPORT_KIND, type ExportKind } from "../types/csv-export"

export const EXPORT_PATHS: Record<ExportKind, string> = {
  [EXPORT_KIND.orders]: EXPORT_ORDERS_PATH,
  [EXPORT_KIND.expenses]: EXPORT_EXPENSES_PATH,
}

// A year of orders streams in pages; it can take far longer than an ordinary request.
export const EXPORT_TIMEOUT_MS = 120_000
// A download is started by the owner's tap: retrying it on its own would download twice.
export const EXPORT_RETRY_LIMIT = 0
// Used only if the server's Content-Disposition is missing a name.
export const FALLBACK_FILE_NAME: Record<ExportKind, string> = {
  [EXPORT_KIND.orders]: "pedidos.csv",
  [EXPORT_KIND.expenses]: "gastos.csv",
}
// The browser must start the download before the blob's URL is released.
export const OBJECT_URL_RELEASE_DELAY_MS = 60_000
