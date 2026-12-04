import {
  and,
  asc,
  auditLog,
  type Database,
  eq,
  inArray,
  isNull,
  product,
  type SQL,
  sql,
  variant,
  variantPrice,
} from "@workspace/db"
import { type AuditLogRow, chunkTableRows } from "../../shared"
import { groupBy } from "../helpers/group-by"
import type { CurrentVariant, VariantEditPlan, VariantUpdate } from "../types/variant-edit"
import { savedStamp } from "./edit-stamps"

export type VariantEditWrite = Omit<VariantEditPlan, "audits"> & {
  auditRows: AuditLogRow[]
  editedAt: number
}

const EXCLUDED_PRICE_CENTS = sql`excluded.price_cents`
const EXCLUDED_IS_PLACEHOLDER = sql`excluded.is_placeholder`
// From the inserted row, not a bound parameter: a full chunk already binds 100 of them.
const EXCLUDED_UPDATED_AT = sql`excluded.updated_at`

export function createVariantEditRepository(db: Database) {
  // Variants of a live product only: an archived product's prices are not edited.
  async function readVariants(filter: SQL | undefined): Promise<CurrentVariant[]> {
    const editable = and(filter, isNull(variant.archivedAt), isNull(product.archivedAt))
    const editableIds = db
      .select({ id: variant.id })
      .from(variant)
      .innerJoin(product, eq(product.id, variant.productId))
      .where(editable)
    const [variants, prices] = await db.batch([
      db
        .select({
          id: variant.id,
          version: variant.version,
          estimatedCostCents: variant.estimatedCostCents,
          costSource: variant.costSource,
        })
        .from(variant)
        .innerJoin(product, eq(product.id, variant.productId))
        .where(editable),
      db
        .select({
          variantId: variantPrice.variantId,
          channel: variantPrice.channel,
          priceCents: variantPrice.priceCents,
          isPlaceholder: variantPrice.isPlaceholder,
        })
        .from(variantPrice)
        .where(inArray(variantPrice.variantId, editableIds))
        .orderBy(asc(variantPrice.channel)),
    ])
    const pricesByVariant = groupBy(prices, (price) => price.variantId)
    return variants.map((row) => ({
      ...row,
      prices: (pricesByVariant.get(row.id) ?? []).map(({ variantId: _, ...price }) => price),
    }))
  }

  function updateVariant(update: VariantUpdate, editedAt: number) {
    return db
      .update(variant)
      .set({ ...update.cost, ...savedStamp(variant, editedAt) })
      .where(and(eq(variant.id, update.id), eq(variant.version, update.expectedVersion)))
  }

  return {
    readVariant(variantId: string): Promise<CurrentVariant[]> {
      return readVariants(eq(variant.id, variantId))
    },

    readProductVariants(productId: string): Promise<CurrentVariant[]> {
      return readVariants(eq(variant.productId, productId))
    },

    readVariantsByIds(variantIds: readonly string[]): Promise<CurrentVariant[]> {
      return readVariants(inArray(variant.id, [...variantIds]))
    },

    // Every variant, price and audit row of one save in one db.batch().
    async write(edit: VariantEditWrite): Promise<void> {
      const priceRows = edit.priceUpserts.map((price) => ({ ...price, updatedAt: edit.editedAt }))
      const statements = [
        ...edit.variantUpdates.map((update) => updateVariant(update, edit.editedAt)),
        ...chunkTableRows(variantPrice, priceRows).map((chunk) =>
          db
            .insert(variantPrice)
            .values(chunk)
            .onConflictDoUpdate({
              target: [variantPrice.variantId, variantPrice.channel],
              set: {
                priceCents: EXCLUDED_PRICE_CENTS,
                isPlaceholder: EXCLUDED_IS_PLACEHOLDER,
                updatedAt: EXCLUDED_UPDATED_AT,
              },
            }),
        ),
        ...chunkTableRows(auditLog, edit.auditRows).map((chunk) =>
          db.insert(auditLog).values(chunk),
        ),
      ]
      const [first, ...rest] = statements
      if (first) {
        await db.batch([first, ...rest])
      }
    },
  }
}

export type VariantEditRepository = ReturnType<typeof createVariantEditRepository>
