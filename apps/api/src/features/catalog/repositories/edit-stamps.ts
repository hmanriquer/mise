import { type SQL, type SQLiteColumn, sql } from "@workspace/db"
import { VERSION_STEP } from "../constants/catalog-edit"

type VersionedColumns = { version: SQLiteColumn }

// The columns every save of a versioned row sets: a new version and its edit time.
export function savedStamp(table: VersionedColumns, editedAt: number) {
  return { version: sql`${table.version} + ${VERSION_STEP}` as SQL<number>, updatedAt: editedAt }
}

export function archivedStamp(table: VersionedColumns, editedAt: number) {
  return { ...savedStamp(table, editedAt), archivedAt: editedAt }
}

// The version a conditional update returned, or undefined when it matched no row.
export async function firstVersion(rows: Promise<{ version: number }[]>) {
  const [row] = await rows
  return row?.version
}

// Option groups and values carry no version: their product's version guards them.
export function unversionedArchivedStamp(editedAt: number) {
  return { updatedAt: editedAt, archivedAt: editedAt }
}
