import type { KyInstance } from "ky"
import {
  EXPORT_PATHS,
  EXPORT_RETRY_LIMIT,
  EXPORT_TIMEOUT_MS,
  FALLBACK_FILE_NAME,
} from "../constants/export-settings"
import type { ExportGateway } from "../types/csv-export"
import { attachmentFileName } from "./attachment-file-name"

// The CSV comes as a file (UTF-8 with BOM for Excel); the server names it after the range.
export function createApiExportGateway(api: KyInstance): ExportGateway {
  return {
    async download({ kind, range }) {
      const response = await api.get(EXPORT_PATHS[kind], {
        searchParams: { from: range.from, to: range.to },
        timeout: EXPORT_TIMEOUT_MS,
        retry: EXPORT_RETRY_LIMIT,
      })
      return {
        fileName: attachmentFileName(response.headers, FALLBACK_FILE_NAME[kind]),
        blob: await response.blob(),
      }
    },
  }
}
