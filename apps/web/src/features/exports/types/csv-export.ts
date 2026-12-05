import type { DateRange, EnumValue } from "@workspace/contracts"

export const EXPORT_KIND = {
  orders: "orders",
  expenses: "expenses",
} as const

export type ExportKind = EnumValue<typeof EXPORT_KIND>

export interface ExportRequest {
  kind: ExportKind
  range: DateRange
}

export interface CsvFile {
  fileName: string
  blob: Blob
}

// GET /api/v1/exports/*.csv through the app's Ky client: same origin, session cookie included.
export interface ExportGateway {
  download(request: ExportRequest): Promise<CsvFile>
}

// Hands the file to the browser's downloads.
export interface FileSaver {
  save(file: CsvFile): void
}

// Built once in the composition root.
export interface ExportsDependencies {
  gateway: ExportGateway
  saver: FileSaver
}
