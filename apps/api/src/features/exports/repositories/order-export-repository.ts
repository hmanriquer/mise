import type { DateRange } from "@workspace/contracts"
import type { Database } from "@workspace/db"
import { distinctOrderKeys, nextCursor } from "../helpers/export-cursor"
import type { ExportCursor, ExportPage, OrderLineExportRow } from "../types/export-rows"
import { orderLinesPageQuery } from "./export-page-queries"

// One query per page. Pages count orders, so an order's lines never split across two pages.
export function createOrderExportRepository(db: Database) {
  return {
    async readPage(
      range: DateRange,
      after: ExportCursor,
      pageSize: number,
    ): Promise<ExportPage<OrderLineExportRow>> {
      const rows = await orderLinesPageQuery(db, range, after, pageSize)
      return { rows, next: nextCursor(distinctOrderKeys(rows), pageSize) }
    },
  }
}

export type OrderExportRepository = ReturnType<typeof createOrderExportRepository>
