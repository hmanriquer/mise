import type { AppVariables } from "../../shared"
import { createReportRepository } from "../repositories/report-repository"
import { createReportService } from "../services/report-service"

export function reportServiceFrom(variables: Pick<AppVariables, "db">) {
  return createReportService({ reports: createReportRepository(variables.db) })
}
