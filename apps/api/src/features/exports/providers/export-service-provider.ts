import type { AppVariables } from "../../shared"
import { EXPORT_PAGE_SIZE } from "../constants/export-settings"
import { createExpenseExportRepository } from "../repositories/expense-export-repository"
import { createOrderExportRepository } from "../repositories/order-export-repository"
import { createExportService } from "../services/export-service"

export function exportServiceFrom(variables: Pick<AppVariables, "db">) {
  return createExportService({
    orders: createOrderExportRepository(variables.db),
    expenses: createExpenseExportRepository(variables.db),
    pageSize: EXPORT_PAGE_SIZE,
  })
}
