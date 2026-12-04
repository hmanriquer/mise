import {
  type DateRange,
  EXPORT_ERROR,
  EXPORT_EXPENSES_PATH,
  EXPORT_ORDERS_PATH,
  exportRangeQuerySchema,
  isWithinExportLimit,
} from "@workspace/contracts"
import { type Context, Hono } from "hono"
import { type AppEnv, ERROR_CODES, HTTP_STATUS } from "../../shared"
import {
  CSV_CONTENT_TYPE,
  EXPENSES_FILE_PREFIX,
  EXPORT_CACHE_CONTROL,
  ORDERS_FILE_PREFIX,
} from "../constants/export-settings"
import { exportFileName } from "../helpers/export-file-name"
import { exportServiceFrom } from "../providers/export-service-provider"
import type { ExportService } from "../services/export-service"

type CsvExport = {
  filePrefix: string
  stream(service: ExportService, range: DateRange): ReadableStream<Uint8Array>
}

function csvDownload({ filePrefix, stream }: CsvExport) {
  return (c: Context<AppEnv>) => {
    const query = exportRangeQuerySchema.safeParse(c.req.query())
    if (!query.success) {
      return c.json({ error: ERROR_CODES.invalidQuery }, HTTP_STATUS.badRequest)
    }
    if (!isWithinExportLimit(query.data)) {
      return c.json({ error: EXPORT_ERROR.rangeTooLarge }, HTTP_STATUS.badRequest)
    }
    return c.body(stream(exportServiceFrom(c.var), query.data), HTTP_STATUS.ok, {
      "content-type": CSV_CONTENT_TYPE,
      "content-disposition": `attachment; filename="${exportFileName(filePrefix, query.data)}"`,
      "cache-control": EXPORT_CACHE_CONTROL,
    })
  }
}

export const exportRoutes = new Hono<AppEnv>()
  .get(
    EXPORT_ORDERS_PATH,
    csvDownload({
      filePrefix: ORDERS_FILE_PREFIX,
      stream: (service, range) => service.ordersCsv(range),
    }),
  )
  .get(
    EXPORT_EXPENSES_PATH,
    csvDownload({
      filePrefix: EXPENSES_FILE_PREFIX,
      stream: (service, range) => service.expensesCsv(range),
    }),
  )
