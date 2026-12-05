import type { DateRange } from "@workspace/contracts"
import { EXPENSE_EXPORT_COLUMNS, ORDER_EXPORT_COLUMNS } from "../constants/export-columns"
import { createCsvStream } from "../helpers/csv-stream"
import { toExpenseCells, toOrderLineCells } from "../helpers/export-cells"
import { firstCursor } from "../helpers/export-cursor"
import type { ExpenseExportRepository } from "../repositories/expense-export-repository"
import type { OrderExportRepository } from "../repositories/order-export-repository"

type ExportServiceDependencies = {
  orders: Pick<OrderExportRepository, "readPage">
  expenses: Pick<ExpenseExportRepository, "readPage">
  pageSize: number
}

export function createExportService({ orders, expenses, pageSize }: ExportServiceDependencies) {
  return {
    ordersCsv(range: DateRange): ReadableStream<Uint8Array> {
      return createCsvStream({
        header: ORDER_EXPORT_COLUMNS,
        firstCursor: firstCursor(range),
        readPage: (after) => orders.readPage(range, after, pageSize),
        toCells: toOrderLineCells,
      })
    },

    expensesCsv(range: DateRange): ReadableStream<Uint8Array> {
      return createCsvStream({
        header: EXPENSE_EXPORT_COLUMNS,
        firstCursor: firstCursor(range),
        readPage: (after) => expenses.readPage(range, after, pageSize),
        toCells: toExpenseCells,
      })
    },
  }
}

export type ExportService = ReturnType<typeof createExportService>
