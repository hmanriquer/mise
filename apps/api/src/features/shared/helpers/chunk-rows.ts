import { getTableColumns, type SQLiteTable } from "@workspace/db"
import { D1_MAX_BOUND_PARAMETERS } from "../constants/d1-limits"

const MIN_ROWS_PER_CHUNK = 1

// Splits a multi-row insert so no statement binds more parameters than D1 allows.
export function chunkRows<T>(rows: readonly T[], columnsPerRow: number): T[][] {
  const size = Math.max(
    MIN_ROWS_PER_CHUNK,
    Math.floor(D1_MAX_BOUND_PARAMETERS / Math.max(columnsPerRow, MIN_ROWS_PER_CHUNK)),
  )
  const chunks: T[][] = []
  for (let start = 0; start < rows.length; start += size) {
    chunks.push(rows.slice(start, start + size))
  }
  return chunks
}

// Sized by every column of the table: an insert may bind a value for each of them.
export function chunkTableRows<T extends SQLiteTable>(
  table: T,
  rows: readonly T["$inferInsert"][],
): T["$inferInsert"][][] {
  return chunkRows(rows, Object.keys(getTableColumns(table)).length)
}
