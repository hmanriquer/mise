import {
  and,
  asc,
  type Database,
  eq,
  inArray,
  isNull,
  optionGroup,
  optionValue,
  variant,
  variantOptionValue,
  variantPrice,
} from "@workspace/db"
import { chunkTableRows } from "../../shared"
import { groupBy } from "../helpers/group-by"
import type { ExistingVariant, StructureGroup, VariantPlacement } from "../types/variant-generation"
import { archivedStamp, savedStamp } from "./edit-stamps"
import { bumpProductVersion, selectProductVersion } from "./product-guard"

export type ProductStructure = {
  product: { name: string; version: number } | undefined
  groups: StructureGroup[]
  variants: ExistingVariant[]
}

export type GenerationWrite = {
  productId: string
  version: number
  editedAt: number
  variants: (typeof variant.$inferInsert)[]
  links: (typeof variantOptionValue.$inferInsert)[]
  prices: (typeof variantPrice.$inferInsert)[]
  relabel: VariantPlacement[]
  archivedIds: string[]
}

export function createVariantGenerationRepository(db: Database) {
  return {
    // One batch: the product, its live option groups and values, and its unarchived variants.
    async readStructure(productId: string): Promise<ProductStructure> {
      const isLiveGroup = and(eq(optionGroup.productId, productId), isNull(optionGroup.archivedAt))
      const liveGroupIds = db.select({ id: optionGroup.id }).from(optionGroup).where(isLiveGroup)
      const isUnarchivedVariant = and(eq(variant.productId, productId), isNull(variant.archivedAt))
      const variantIds = db.select({ id: variant.id }).from(variant).where(isUnarchivedVariant)
      const [products, groups, values, variants, links] = await db.batch([
        selectProductVersion(db, productId),
        db
          .select({ id: optionGroup.id })
          .from(optionGroup)
          .where(isLiveGroup)
          .orderBy(asc(optionGroup.sortOrder), asc(optionGroup.id)),
        db
          .select({
            id: optionValue.id,
            groupId: optionValue.optionGroupId,
            name: optionValue.name,
          })
          .from(optionValue)
          .where(
            and(inArray(optionValue.optionGroupId, liveGroupIds), isNull(optionValue.archivedAt)),
          )
          .orderBy(asc(optionValue.sortOrder), asc(optionValue.id)),
        db
          .select({ id: variant.id, label: variant.label, sortOrder: variant.sortOrder })
          .from(variant)
          .where(isUnarchivedVariant),
        db
          .select()
          .from(variantOptionValue)
          .where(inArray(variantOptionValue.variantId, variantIds)),
      ])
      const valuesByGroup = groupBy(values, (value) => value.groupId)
      const linksByVariant = groupBy(links, (link) => link.variantId)
      return {
        product: products[0],
        groups: groups.map((group) => ({
          values: (valuesByGroup.get(group.id) ?? []).map(({ id, name }) => ({ id, name })),
        })),
        variants: variants.map((row) => ({
          ...row,
          optionValueIds: (linksByVariant.get(row.id) ?? []).map((link) => link.optionValueId),
        })),
      }
    },

    // The product's new version, new variants with their links and prices, relabels and
    // archives: all of it lands, or none of it.
    async write(generation: GenerationWrite): Promise<void> {
      const { editedAt } = generation
      await db.batch([
        bumpProductVersion(db, generation.productId, generation.version, editedAt),
        ...chunkTableRows(variant, generation.variants).map((chunk) =>
          db.insert(variant).values(chunk),
        ),
        ...chunkTableRows(variantOptionValue, generation.links).map((chunk) =>
          db.insert(variantOptionValue).values(chunk),
        ),
        ...chunkTableRows(variantPrice, generation.prices).map((chunk) =>
          db.insert(variantPrice).values(chunk),
        ),
        ...generation.relabel.map((placement) =>
          db
            .update(variant)
            .set({
              label: placement.label,
              sortOrder: placement.sortOrder,
              ...savedStamp(variant, editedAt),
            })
            .where(eq(variant.id, placement.id)),
        ),
        ...generation.archivedIds.map((id) =>
          db.update(variant).set(archivedStamp(variant, editedAt)).where(eq(variant.id, id)),
        ),
      ])
    },
  }
}

export type VariantGenerationRepository = ReturnType<typeof createVariantGenerationRepository>
