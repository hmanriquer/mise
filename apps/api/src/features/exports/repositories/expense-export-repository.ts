import type { DateRange } from "@workspace/contracts"
import type { Database } from "@workspace/db"
import { nextCursor } from "../helpers/export-cursor"
import type { ExpenseExportRow, ExportCursor, ExportPage } from "../types/export-rows"
import { expensesPageQuery } from "./export-page-queries"

// One query per page.
export function createExpenseExportRepository(db: Database) {
  return {
    async readPage(
      range: DateRange,
      after: ExportCursor,
      pageSize: number,
    ): Promise<ExportPage<ExpenseExportRow>> {
      const rows = await expensesPageQuery(db, range, after, pageSize)
      return { rows, next: nextCursor(rows, pageSize) }
    },
  }
}

export type ExpenseExportRepository = ReturnType<typeof createExpenseExportRepository>
