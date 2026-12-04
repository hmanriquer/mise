import type { Table } from "dexie"
import type { z } from "zod"
import type { RecordStore } from "../types/stores"
import type { KeyedRow } from "./mise-database"

// A value that no longer parses (an older shape) reads as missing, so it is fetched again.
export function createDexieRecordStore<T>(
  table: Table<KeyedRow, string>,
  key: string,
  schema: z.ZodType<T>,
): RecordStore<T> {
  return {
    async read() {
      const row = await table.get(key)
      if (row === undefined) {
        return null
      }
      return schema.safeParse(row.value).data ?? null
    },
    async save(value) {
      await table.put({ key, value: schema.parse(value) })
    },
  }
}
