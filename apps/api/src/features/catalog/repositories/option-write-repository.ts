import {
  and,
  type Database,
  eq,
  inArray,
  isNull,
  optionGroup,
  optionValue,
  product,
  type SQLWrapper,
  variant,
  variantOptionValue,
} from "@workspace/db"
import { archivedStamp, unversionedArchivedStamp } from "./edit-stamps"
import { bumpProductVersion } from "./product-guard"

export type OptionGroupInsert = typeof optionGroup.$inferInsert
export type OptionValueInsert = typeof optionValue.$inferInsert
export type OptionChanges = Partial<Pick<OptionGroupInsert, "name" | "sortOrder">>

// The product an option belongs to, at the version a save must match.
export type OptionOwner = { productId: string; productVersion: number }

// Who guards a save: the product, at the version the client read.
export type ProductGuard = { productId: string; version: number; editedAt: number }

export function createOptionWriteRepository(db: Database) {
  const ownerColumns = { productId: product.id, productVersion: product.version }
  const isLiveProduct = isNull(product.archivedAt)

  function bump(guard: ProductGuard) {
    return bumpProductVersion(db, guard.productId, guard.version, guard.editedAt)
  }

  // Variants made of any of these option values stop being sold; past orders keep their names.
  function archiveVariantsOf(valueIds: SQLWrapper | string[], editedAt: number) {
    const linked = db
      .select({ id: variantOptionValue.variantId })
      .from(variantOptionValue)
      .where(inArray(variantOptionValue.optionValueId, valueIds))
    return db
      .update(variant)
      .set(archivedStamp(variant, editedAt))
      .where(and(isNull(variant.archivedAt), inArray(variant.id, linked)))
  }

  return {
    async findGroupOwner(groupId: string): Promise<OptionOwner | undefined> {
      const [owner] = await db
        .select(ownerColumns)
        .from(optionGroup)
        .innerJoin(product, eq(product.id, optionGroup.productId))
        .where(and(eq(optionGroup.id, groupId), isNull(optionGroup.archivedAt), isLiveProduct))
      return owner
    },

    async findValueOwner(valueId: string): Promise<OptionOwner | undefined> {
      const [owner] = await db
        .select(ownerColumns)
        .from(optionValue)
        .innerJoin(optionGroup, eq(optionGroup.id, optionValue.optionGroupId))
        .innerJoin(product, eq(product.id, optionGroup.productId))
        .where(
          and(
            eq(optionValue.id, valueId),
            isNull(optionValue.archivedAt),
            isNull(optionGroup.archivedAt),
            isLiveProduct,
          ),
        )
      return owner
    },

    async insertGroup(guard: ProductGuard, row: OptionGroupInsert): Promise<void> {
      await db.batch([bump(guard), db.insert(optionGroup).values(row)])
    },

    async updateGroup(guard: ProductGuard, id: string, changes: OptionChanges): Promise<void> {
      await db.batch([
        bump(guard),
        db
          .update(optionGroup)
          .set({ ...changes, updatedAt: guard.editedAt })
          .where(eq(optionGroup.id, id)),
      ])
    },

    // The group, its values and every variant made of them, in one batch.
    async archiveGroup(guard: ProductGuard, id: string): Promise<void> {
      const valueIds = db
        .select({ id: optionValue.id })
        .from(optionValue)
        .where(eq(optionValue.optionGroupId, id))
      await db.batch([
        bump(guard),
        archiveVariantsOf(valueIds, guard.editedAt),
        db
          .update(optionValue)
          .set(unversionedArchivedStamp(guard.editedAt))
          .where(and(eq(optionValue.optionGroupId, id), isNull(optionValue.archivedAt))),
        db
          .update(optionGroup)
          .set(unversionedArchivedStamp(guard.editedAt))
          .where(eq(optionGroup.id, id)),
      ])
    },

    async insertValue(guard: ProductGuard, row: OptionValueInsert): Promise<void> {
      await db.batch([bump(guard), db.insert(optionValue).values(row)])
    },

    async updateValue(guard: ProductGuard, id: string, changes: OptionChanges): Promise<void> {
      await db.batch([
        bump(guard),
        db
          .update(optionValue)
          .set({ ...changes, updatedAt: guard.editedAt })
          .where(eq(optionValue.id, id)),
      ])
    },

    async archiveValue(guard: ProductGuard, id: string): Promise<void> {
      await db.batch([
        bump(guard),
        archiveVariantsOf([id], guard.editedAt),
        db
          .update(optionValue)
          .set(unversionedArchivedStamp(guard.editedAt))
          .where(eq(optionValue.id, id)),
      ])
    },
  }
}

export type OptionWriteRepository = ReturnType<typeof createOptionWriteRepository>
