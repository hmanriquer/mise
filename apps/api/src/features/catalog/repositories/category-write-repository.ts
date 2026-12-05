import { and, category, type Database, eq, isNull } from "@workspace/db"
import { archivedStamp, firstVersion, savedStamp } from "./edit-stamps"

export type CategoryInsert = typeof category.$inferInsert
export type CategoryChanges = Partial<Pick<CategoryInsert, "name" | "sortOrder" | "isActive">>

export function createCategoryWriteRepository(db: Database) {
  function whereCurrent(id: string, version: number) {
    return and(eq(category.id, id), eq(category.version, version), isNull(category.archivedAt))
  }

  return {
    async insert(row: CategoryInsert): Promise<void> {
      await db.insert(category).values(row)
    },

    // Undefined when the category is archived or missing.
    findVersion(id: string): Promise<number | undefined> {
      return firstVersion(
        db
          .select({ version: category.version })
          .from(category)
          .where(and(eq(category.id, id), isNull(category.archivedAt))),
      )
    },

    // Conditional on the version, so a concurrent save cannot be overwritten.
    update(id: string, version: number, changes: CategoryChanges, editedAt: number) {
      return firstVersion(
        db
          .update(category)
          .set({ ...changes, ...savedStamp(category, editedAt) })
          .where(whereCurrent(id, version))
          .returning({ version: category.version }),
      )
    },

    archive(id: string, version: number, editedAt: number) {
      return firstVersion(
        db
          .update(category)
          .set(archivedStamp(category, editedAt))
          .where(whereCurrent(id, version))
          .returning({ version: category.version }),
      )
    },
  }
}

export type CategoryWriteRepository = ReturnType<typeof createCategoryWriteRepository>
